export type DeepPaths<T, Prev extends string = ""> = {
    [K in keyof T & string]: T[K] extends Array<infer U>
        ?
              | `${Prev}${K}`
              | `${Prev}${K}[${number}]`
              | `${Prev}${K}[${number}].${DeepPaths<U> extends infer R ? (R extends string ? R : never) : never}`
        : T[K] extends object
        ? `${Prev}${K}` | `${Prev}${K}.${DeepPaths<T[K]> extends infer R ? (R extends string ? R : never) : never}`
        : `${Prev}${K}`;
}[keyof T & string];

export type Path<T> = DeepPaths<T>;
export type Value<T, P extends string> = P extends `${infer Key}[${infer _Index}]${infer Rest}`
    ? Key extends keyof T
        ? T[Key] extends Array<infer U>
            ? Rest extends `.${infer R}`
                ? Value<U, R>
                : U
            : never
        : never
    : P extends `${infer Key}.${infer Rest}`
    ? Key extends keyof T
        ? Value<T[Key], Rest>
        : never
    : P extends keyof T
    ? T[P]
    : never;
