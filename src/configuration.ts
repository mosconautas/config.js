export interface IConfiguration<T = any>
    extends IConfigurationGetter,
        IConfigurationSetter,
        IConfigurationHas,
        IConfigurationLoader,
        IConfigurationIterable<T>,
        IConfigurationUnsetter,
        IConfigurationClear {}

export interface IConfigurationGetter {
    /**
     * @description Get a configuration value.
     * @example
     * // config.json
     * {
     *  port: 8080,
     *  logger: {
     *    level: "debug"
     *  }
     * }
     *
     * // main.ts
     * config.get("port") // 8080
     * config.get("logger") // { level: "debug" }
     * config.get("logger.level") // "debug"
     * config.get(["logger", "level"]) // debug
     */
    get(key: string | string[]): string | null;
    get<T = string | object>(key: string | string[], options?: { parse?(value: string): T }): T | null;
    get<T = string | object>(key: string | string[], options?: { defaultValue: T; parse?(value: string): T }): T;
}

export interface IConfigurationSetter {
    /**
     * @description Set a configuration value.
     */
    set<T>(key: string | string[], value: T): Promise<T>;
}

export interface IConfigurationUnsetter {
    /**
     * @description Unset a configuration value.
     */
    unset(key: string | string[]): Promise<boolean>;
}

export interface IConfigurationHas {
    /**
     * @description Check if a configuration value exists.
     */
    has(key: string | string[]): boolean;
}

export interface IConfigurationIterable<T> {
    [Symbol.iterator](): IterableIterator<[string, T[keyof T]]>;

    get source(): T;

    keys(): string[];
    values(): T[keyof T][];
    entries(): [string, T[keyof T]][];
}

export interface IConfigurationClear {
    /**
     * @description Clear all configuration values.
     */
    clear(): Promise<void>;
}

export interface IConfigurationLoader {
    load(): Promise<IConfiguration>;
    load(uri: string): Promise<IConfiguration>;
    load(source: object): Promise<IConfiguration>;
}

export interface IXmlLoader extends IConfigurationLoader {
    xml(xml: string): Promise<IConfiguration>;
}

export interface IYmlLoader extends IConfigurationLoader {
    yml(yaml: string): Promise<IConfiguration>;
}

export interface IYamlLoader extends IConfigurationLoader {
    yaml(yaml: string): Promise<IConfiguration>;
}

export interface ITomlLoader extends IConfigurationLoader {
    toml(toml: string): Promise<IConfiguration>;
}

export interface IJsonLoader extends IConfigurationLoader {
    json(json: string): Promise<IConfiguration>;
}
