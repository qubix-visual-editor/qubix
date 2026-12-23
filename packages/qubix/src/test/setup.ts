import "@testing-library/jest-dom";

// Suppress happy-dom errors when loading iframes with external URLs
const originalError = console.error;

console.error = (...args: unknown[]) => {
  const message = String(args[0] || "");

  if (
    message.includes("AsyncTaskManager") ||
    message.includes("AbortError") ||
    message.includes("NetworkError") ||
    message.includes("Failed to execute")
  ) {
    return;
  }

  originalError.apply(console, args);
};

// Suppress unhandled rejections from happy-dom
process.on("unhandledRejection", (reason) => {
  const message = String(reason || "");

  if (
    message.includes("AsyncTaskManager") ||
    message.includes("AbortError") ||
    message.includes("NetworkError")
  ) {
    return;
  }

  throw reason;
});
