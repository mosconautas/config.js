import get from "lodash/get";
import has from "lodash/has";
import set from "lodash/set";
import unset from "lodash/unset";
import { ConfigurationLoader } from "./configuration.loader";
import { MissingConfigurationException, Path, Value } from "./facade";
import { IConfiguration } from "./ports";

export function config<T extends object = object>(uri: string): Configuration<T>;
export function config<T extends object = object>(source: T): Configuration<T>;
export function config<T extends object = object>(sourceOrUri: T | string): Configuration<T>;
export function config<T extends object = object>(sourceOrUri: T | string): Configuration<T> {
    return new Configuration<T>(sourceOrUri);
}

export class Configuration<T extends any = any> extends ConfigurationLoader<T> implements IConfiguration<T> {
    protected static _instance: Configuration;
    public static get instance(): Configuration {
        if (!Configuration._instance) {
            Configuration._instance = new Configuration();
        }

        return Configuration._instance;
    }

    constructor();
    constructor(uri: string);
    constructor(source: object);
    constructor(sourceOrUri: object | string);
    constructor(sourceOrUri?: object | string) {
        super();

        if (sourceOrUri) {
            this.load(sourceOrUri);
        }
    }

    public get<K extends Path<T>, V = Value<T, K>>(key: K, options?: { parse?(value: string): V }): V | null {
        const value = get<any, any>(this._source, key) ?? null;

        if (value === null) {
            return null;
        }

        return options?.parse ? options.parse(value) : value;
    }

    public getOrDefault<K extends Path<T>, V = Value<T, K>>(
        key: K,
        options: { defaultValue: V; parse?(value: string): V },
    ): V {
        const value = this.get<K, V>(key, options);

        if (value === null || value === undefined) {
            return options.defaultValue;
        }

        return value;
    }

    public require<K extends Path<T>, V = Value<T, K>>(key: K, options?: { parse?(value: string): V }): V {
        const value = this.get<K, V>(key, options);

        if (value === null || value === undefined) {
            throw new MissingConfigurationException(key.toString());
        }

        return value as V;
    }

    public async set<K extends Path<T>>(key: K, value: Value<T, K>): Promise<Value<T, K>> {
        return set<Value<T, K>>(this._source, key, value);
    }

    public async unset<K extends Path<T>>(key: K): Promise<boolean> {
        return unset(this._source, key);
    }

    public has<K extends Path<T>>(key: K): boolean {
        return has(this._source, key);
    }

    public async clear(): Promise<void> {
        this._source = {};
    }
}
