import { NotFoundException } from "@mosconautas/error";
import { LoadOptions } from "js-yaml";
import cloneDeep from "lodash/cloneDeep";
import extend from "lodash/extend";
import { existsSync, readFileSync } from "node:fs";
import { ParserOptions } from "xml2js";
import type { IConfiguration, IJsonLoader, ITomlLoader, IXmlLoader, IYamlLoader, IYmlLoader } from "../configuration";

export abstract class ConfigurationLoader<T extends object = object>
    implements IConfiguration<T>, IXmlLoader, IYmlLoader, IYamlLoader, ITomlLoader, IJsonLoader
{
    protected _source: any = {};
    public get source(): T {
        return cloneDeep(this._source);
    }

    public [Symbol.iterator](): IterableIterator<[string, T[keyof T]]> {
        return this.entries()[Symbol.iterator]();
    }

    public abstract get(key: string | string[]): string | null;
    public abstract get<T = string | object>(key: string | string[], options?: { parse?(value: string): T }): T | null;
    public abstract get<T = string | object>(
        key: string | string[],
        options?: { defaultValue: T; parse?(value: string): T }
    ): T;

    public abstract set<T>(key: string | string[], value: T): Promise<T>;

    public abstract has(key: string | string[]): boolean;

    public abstract unset(key: string | string[]): Promise<boolean>;

    public abstract clear(): Promise<void>;

    public keys():string[] {
        return Object.keys(this._source)
    }

    public values(): T[keyof T][] {
        return Object.values(this._source);
    }

    public entries(): [string, T[keyof T]][] {
        return Object.entries(this._source);
    }

    public async load(): Promise<IConfiguration>;
    public async load(uri: string): Promise<IConfiguration>;
    public async load(source: object): Promise<IConfiguration>;
    public async load(sourceOrUri: object | string): Promise<IConfiguration>;
    public async load(sourceOrUri?: object | string): Promise<IConfiguration> {
        if (!sourceOrUri) {
            throw new TypeError("No source or uri provided");
        }

        if (typeof sourceOrUri === "string") {
            if (existsSync(sourceOrUri) === false) {
                throw new NotFoundException(`Configuration file not found: ${sourceOrUri}`);
            }

            const text = readFileSync(sourceOrUri, "utf8");
            const extension = sourceOrUri.split(".").pop();

            switch (extension) {
                case "yml":
                case "yaml":
                    return await this.yml(text);
                case "xml":
                    return await this.xml(text);
                case "toml":
                    return await this.toml(text);
                case "json":
                    return await this.json(text);
                default:
                    throw new Error(`Extension "${extension}" not suported.`);
            }
        }

        this._source = extend(this._source, sourceOrUri);

        return this;
    }

    public async xml(xml: string, options?: ParserOptions): Promise<IConfiguration> {
        const loader = await import("xml2js");

        return this.load(
            await loader.parseStringPromise(xml, Object.assign({ explicitArray: false, mergeAttrs: true }, options))
        );
    }

    public async yml(yaml: string, options?: LoadOptions): Promise<IConfiguration> {
        const loader = await import("js-yaml");

        return new Promise((resolve, reject) => {
            loader.loadAll(yaml, (doc: any) => resolve(this.load(doc)), options);
        });
    }

    public async yaml(yaml: string, options?: LoadOptions): Promise<IConfiguration> {
        return await this.yml(yaml, options);
    }

    public async toml(toml: string): Promise<IConfiguration> {
        const loader = await import("toml");

        return this.load(loader.parse(toml));
    }

    public async json(json: string): Promise<IConfiguration> {
        return this.load(JSON.parse(json));
    }
}
