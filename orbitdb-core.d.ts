// @orbitdb/core ships no type declarations of its own. Pull in the official
// ambient `declare module "@orbitdb/core"` typings from @orbitdb/core-types.
/// <reference types="@orbitdb/core-types" />

// @orbitdb/core-types does not type the "events" database, so describe it here.
declare module "@orbitdb/core" {
  export type EventsDatabase = BaseDatabase & {
    type: "events";
    add: (value: unknown) => Promise<string>;
    get: (hash: string) => Promise<unknown>;
    iterator: (filters?: {
      gt?: string;
      gte?: string;
      lt?: string;
      lte?: string;
      amount?: number;
    }) => AsyncGenerator<{ hash: string; value: unknown }>;
    all: () => Promise<{ hash: string; value: unknown }[]>;
  };
}
