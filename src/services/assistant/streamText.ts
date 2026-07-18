/**
 * Splits a full response string into word-ish chunks and invokes onChunk
 * with progressively longer partial strings, on a delay — simulating
 * token-by-token streaming for the chat UI regardless of whether the
 * underlying AssistantResponder actually streams. (A future real-LLM
 * responder using SSE could instead call onChunk directly per token and
 * skip this utility entirely — it's only needed for responders that
 * return a complete string up front.)
 *
 * Returns a cancel function so an in-flight stream can be aborted if the
 * user sends a new message before the previous reply finishes.
 */
export function streamText(
  fullText: string,
  onChunk: (partial: string) => void,
  onDone: () => void,
  msPerWord = 35
): () => void {
  const words = fullText.split(/(\s+)/); // keep whitespace tokens so spacing survives
  let index = 0;
  let cancelled = false;
  let timeoutId: ReturnType<typeof setTimeout>;

  const step = () => {
    if (cancelled) return;
    index++;
    onChunk(words.slice(0, index).join(''));
    if (index < words.length) {
      timeoutId = setTimeout(step, msPerWord);
    } else {
      onDone();
    }
  };

  timeoutId = setTimeout(step, msPerWord);

  return () => {
    cancelled = true;
    clearTimeout(timeoutId);
  };
}
