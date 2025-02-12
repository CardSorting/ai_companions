declare global {
  namespace Deno {
    interface Env {
      get(key: string): string | undefined;
      set(key: string, value: string): void;
      delete(key: string): void;
      toObject(): { [key: string]: string };
    }

    interface Core {
      env: Env;
    }

    interface Window {
      env: Env;
    }
  }
}

// Export something to make this a module
export {};
