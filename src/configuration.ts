import { Path, Value } from "./facade";

export interface IConfiguration<T extends object = any>
    extends IConfigurationGetter<T>,
        IConfigurationSetter<T>,
        IConfigurationHas<T>,
        IConfigurationLoader,
        IConfigurationIterable<T>,
        IConfigurationUnsetter<T>,
        IConfigurationClear {}

export interface IConfigurationGetter<T extends object = object> {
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
    get<K extends Path<T>>(key: K): Value<T, K> | null;
    get<K extends Path<T>, V = Value<T, K>>(key: K, options?: {
        parse?(value: string): V;
    }): V | null;
    get<K extends Path<T>, V = Value<T, K>>(key: K, options?: {
        defaultValue: V;
        parse?(value: string): V;
    }): V;
}

export interface IConfigurationSetter<T extends object = object> {
    /**
     * @description Set a configuration value.
     */
    set<K extends Path<T>>(key: K, value: Value<T, K>): Promise<Value<T, K>>;
}

export interface IConfigurationUnsetter<T extends object = object> {
    /**
     * @description Unset a configuration value.
    */
    unset<K extends Path<T>>(key: K): Promise<boolean>;
}

export interface IConfigurationHas<T extends object = object> {
    /**
     * @description Check if a configuration value exists.
     */
    has<K extends Path<T>>(key: K): boolean;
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
