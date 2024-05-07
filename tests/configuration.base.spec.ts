import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { config, Configuration } from "../src";

describe(Configuration.name, () => {
    let sut: Configuration;

    beforeEach(() => {
        sut = config({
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

    describe("load", () => {
        it("Should load a configuration object", () => {
            expect(sut.get("port")).toBe(8080);
        });

        it("Should override existing configuration values", async () => {
            expect(sut.get("port")).toBe(8080);

            await sut.load({ port: 3000 });

            expect(sut.get("port")).toBe(3000);
        });

        it("Should load a configuration file", async () => {
            const file = `${tmpdir()}/config.json`;

            writeFileSync(file, JSON.stringify({ port: 3000 }));

            await sut.load(file);

            expect(sut.get("port")).toBe(3000);
        });

        it("Should load a configuration file form yaml", async () => {
            await sut.yaml("port: 3000");

            expect(sut.get("port")).toBe(3000);
        });

        it("Should load a configuration file form yml", async () => {
            await sut.yml("port: 3000");

            expect(sut.get("port")).toBe(3000);
        });

        it("Should load a configuration file form toml", async () => {
            await sut.toml("port = 3000");

            expect(sut.get("port")).toBe(3000);
        });

        it("Should load a configuration file form xml", async () => {
            await sut.xml(`<port>3000</port>`);

            expect(sut.get("port", { parse: Number })).toBe(3000);
        });

        it("Should throw an error if the file extension is not supported", async () => {
            const file = `${tmpdir()}/config.txt`;

            writeFileSync(file, JSON.stringify({ port: 3000 }));

            await expect(sut.load(file)).rejects.toThrow(`Extension "txt" not suported.`);
        });

        it("Should throw an error if the file does not exist", async () => {
            await expect(sut.load("foo.json")).rejects.toThrow("Configuration file not found: foo.json");
        });
    });
});
