import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { InMemoryConfiguration } from "../src";

describe(InMemoryConfiguration.name, () => {
    let sut: InMemoryConfiguration;

    beforeAll(() => {
        sut = InMemoryConfiguration.instance;
    });

    beforeEach(() => {
        sut.clear();
        sut.load({
            port: 8080,
            logger: {
                level: "debug",
            },
        });
    });

    describe("get", () => {
        it("Should return the value of a key", () => {
            expect(sut.get("port")).toBe(8080);
            expect(sut.get("logger")).toEqual({ level: "debug" });
            expect(sut.get("logger.level")).toBe("debug");
            expect(sut.get(["logger", "level"])).toBe("debug");
        });

        it("Should return the default value of a key", () => {
            expect(sut.get("foo", { defaultValue: "bar" })).toBe("bar");
        });

        it("Should return null if the key does not exist", () => {
            expect(sut.get("foo")).toBeNull();
        });

        it("Should return the transformed value of a key", () => {
            sut.set("port", "3000");

            expect(sut.get("port", { parse: Number })).toBe(3000);
        });
    });

    describe("set", () => {
        it("Should set the value of a key", () => {
            expect(sut.get("foo")).toBeNull();

            sut.set("foo", "bar");

            expect(sut.get("foo")).toBe("bar");
        });
    });

    describe("unset", () => {
        it("Should unset the value of a key", () => {
            expect(sut.get("port")).toBe(8080);

            sut.unset("port");

            expect(sut.get("port")).toBeNull();
        });
    });

    describe("has", () => {
        it("Should return true if the key exists", () => {
            expect(sut.has("port")).toBe(true);
        });

        it("Should return false if the key does not exist", () => {
            expect(sut.has("foo")).toBe(false);
        });
    });

    describe("clear", () => {
        it("Should clear all configuration values", () => {
            expect(sut.get("port")).toBe(8080);

            sut.clear();

            expect(sut.get("port")).toBeNull();
        });
    });

    describe("getEnv", () => {
        it("Should return the value of an environment variable", () => {
            expect(sut.getEnv("NODE_ENV")).toBe("test");
        });

        it("Should return the default value of an environment variable", () => {
            expect(sut.getEnv("foo", { defaultValue: "bar" })).toBe("bar");
        });

        it("Should return null if the environment variable does not exist", () => {
            expect(sut.getEnv("foo")).toBeNull();
        });

        it("Should return the transformed value of an environment variable", () => {
            process.env.PORT = "8080";

            expect(sut.getEnv("PORT", { parse: Number })).toBe(8080);
        });
    });

    describe("load", () => {
        it("Should load a configuration object", () => {
            expect(sut.get("port")).toBe(8080);
        });

        it("Should override existing configuration values", () => {
            expect(sut.get("port")).toBe(8080);

            sut.load({ port: 3000 });

            expect(sut.get("port")).toBe(3000);
        });

        it("Should load a configuration file", () => {
            const file = `${tmpdir()}/config.json`;

            writeFileSync(file, JSON.stringify({ port: 3000 }));

            sut.load(file);

            expect(sut.get("port")).toBe(3000);
        });

        it("Should load a configuration file from environment variable", () => {
            sut.fromEnv("PORT=8080");

            expect(sut.getEnv("PORT")).toBe("8080");
        });

        it("Should load a configuration file form yaml", () => {
            sut.fromYaml("port: 3000");

            expect(sut.get("port")).toBe(3000);
        });

        it("Should load a configuration file form yml", () => {
            sut.fromYml("port: 3000");

            expect(sut.get("port")).toBe(3000);
        });

        it("Should load a configuration file form toml", () => {
            sut.fromToml("port = 3000");

            expect(sut.get("port")).toBe(3000);
        });

        it("Should load a configuration file form xml", () => {
            sut.fromXml("<port>3000</port>");

            expect(sut.get("port", { parse: Number })).toBe(3000);
        });

        it("Should throw an error if the file extension is not supported", () => {
            const file = `${tmpdir()}/config.txt`;

            writeFileSync(file, JSON.stringify({ port: 3000 }));

            expect(() => sut.load(file)).rejects.toThrowError("Unsupported configuration file extension: txt");
        });

        it("Should throw an error if the file does not exist", () => {
            expect(() => sut.load("foo.json")).rejects.toThrowError("Configuration file not found: foo.json");
        });
    });
});
