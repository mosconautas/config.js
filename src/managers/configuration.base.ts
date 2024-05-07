import get from "lodash/get";
import has from "lodash/has";
import set from "lodash/set";
import unset from "lodash/unset";
import type { IConfiguration } from "../configuration";
import { Path, Value } from "../facade";
import { ConfigurationLoader } from "./configuration-loader";

export function config<T extends object = object>(uri: string): IConfiguration<T>;
export function config<T extends object = object>(source: T): IConfiguration<T>;
export function config<T extends object = object>(sourceOrUri: T | string): IConfiguration<T>;
export function config<T extends object = object>(sourceOrUri: T | string): IConfiguration<T> {
    return new Configuration<T>(sourceOrUri);
}

export class Configuration<T extends object = object> extends ConfigurationLoader<T> implements IConfiguration<T> {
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

      public get<K extends Path<T>>(key: K): Value<T, K> | null;
      public get<K extends Path<T>, V = Value<T, K>>(key: K, options?: {           parse?(value: string): V;       }): V | null;
      public get<K extends Path<T>, V = Value<T, K>>(key: K, options?: {           defaultValue: V;           parse?(value: string): V;       }): V;
    public get<T = string | object>(): T | string | null {
        const key = arguments[0] as string;
        const options = arguments[1] as {
            parse?(value: string): T;
            defaultValue?: T;
        };

        const value = get<any, any>(this._source, key) ?? null;

        if (value === null) {
            return options?.defaultValue ?? null;
        }

        return options?.parse ? options.parse(value) : value;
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
