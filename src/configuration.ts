export interface IConfiguration
    extends IConfigurationGetter,
        IGetEnvironmentConfiguration,
        IConfigurationSetter,
        IConfigurationHas,
        IConfigurationLoader,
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

export interface IGetEnvironmentConfiguration {
    getEnv(key: string): string | null;
    getEnv<T = string | object>(key: string, options?: { parse?(value: string): T }): T | null;
    getEnv<T = string | object>(key: string, options?: { defaultValue: T; parse?(value: string): T }): T;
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

export interface IConfigurationClear {
    /**
     * @description Clear all configuration values.
     */
    clear(): Promise<void>;
}

export interface IConfigurationLoader {
    load(): Promise<void>;
    load(uri: string): Promise<void>;
    load(source: object): Promise<void>;
}

export interface IEnvLoader extends IConfigurationLoader {
    env(file?: string, override?: boolean): void;
}

export interface IXmlLoader extends IConfigurationLoader {
    xml(xml: string): void;
}

export interface IYmlLoader extends IConfigurationLoader {
    yml(yaml: string): void;
}

export interface IYamlLoader extends IConfigurationLoader {
    yaml(yaml: string): void;
}

export interface ITomlLoader extends IConfigurationLoader {
    toml(toml: string): void;
}

export interface IJsonLoader extends IConfigurationLoader {
    json(json: string): void;
}
