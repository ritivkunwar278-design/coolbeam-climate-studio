import { createFileRoute } from "@tanstack/react-router";
import {
  CLIMATE_ADVICE_NOTICE,
  describeChanges,
  parseClimateAdviceRequest,
  type ClimateAdviceFailure,
  type ClimateAdviceSuccess,
} from "@/lib/climate-advice";

const MAX_BODY_BYTES = 10_000;
const noStore = { "cache-control": "no-store" };

function failure(
  status: number,
  error: ClimateAdviceFailure["error"],
  headers: Record<string, string> = {},
): Response {
  const body: ClimateAdviceFailure = { ok: false, error };
  return Response.json(body, { status, headers: { ...noStore, ...headers } });
}

const methodNotAllowed = () =>
  failure(
    405,
    { code: "method_not_allowed", message: "Send a POST request with a JSON body.", retryable: false },
    { allow: "POST" },
  );

export const Route = createFileRoute("/api/climate-advice")({
  server: {
    handlers: {
      GET: async () => methodNotAllowed(),
      POST: async ({ request }) => {
        const raw = await request.text();
        if (raw.length > MAX_BODY_BYTES) {
          return failure(413, { code: "payload_too_large", message: "The request is too large.", retryable: false });
        }
        let json: unknown;
        try {
          json = JSON.parse(raw);
        } catch {
          return failure(400, { code: "invalid_json", message: "The request body must be valid JSON.", retryable: false });
        }
        const parsed = parseClimateAdviceRequest(json);
        if (!parsed.ok) {
          return failure(422, {
            code: "validation_failed",
            message: "Some of the scenario values are missing or out of range.",
            retryable: false,
            fields: parsed.fields,
          });
        }

        const { ClimateAdviceError, generateClimateAdvice } = await import("@/lib/climate-advice.server");
        try {
          const advice = await generateClimateAdvice(parsed.data);
          const body: ClimateAdviceSuccess = {
            ok: true,
            illustrative: true,
            notice: CLIMATE_ADVICE_NOTICE,
            neighbourhood: parsed.data.neighbourhood,
            changes: describeChanges(parsed.data),
            advice,
            generatedAt: new Date().toISOString(),
          };
          return Response.json(body, { headers: noStore });
        } catch (error) {
          if (error instanceof ClimateAdviceError) {
            return failure(
              error.status,
              { code: error.code, message: error.message, retryable: error.retryable },
              error.retryAfterSeconds ? { "retry-after": String(Math.ceil(error.retryAfterSeconds)) } : {},
            );
          }
          console.error("[climate-advice] unexpected error:", error);
          return failure(502, {
            code: "ai_failed",
            message: "The AI service could not produce advice. Please try again.",
            retryable: true,
          });
        }
      },
    },
  },
});
