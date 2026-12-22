import { afterEach, describe, expect, it } from "bun:test";
import { EVM_METHODS, SOLANA_METHODS, maxBatch, parseCalls } from "./methods.ts";

const call = (method: unknown, id = 1) => ({ jsonrpc: "2.0", id, method, params: [] });
const parse = (body: unknown, chain = "base") => parseCalls(JSON.stringify(body), chain);
afterEach(() => void delete process.env.RPC_PROXY_CALLS_PER_MINUTE);

describe("parseCalls", () => {
  it("passes a read, alone and in a batch", () => {
    expect(parse(call("eth_call"))).toMatchObject({ methods: ["eth_call"] });
    expect(parse([call("eth_call"), call("eth_getLogs", 2)])).toMatchObject({ methods: ["eth_call", "eth_getLogs"] });
  });

  it("refuses a write, a trace, or either hidden in a batch", () => {
    for (const m of ["eth_sendRawTransaction", "eth_sendTransaction", "eth_sign", "debug_traceTransaction", "trace_block"]) {
      expect(parse(call(m))).toMatchObject({ code: -32601 });
      expect(parse([call("eth_call"), call(m)])).toMatchObject({ code: -32601 });
    }
    expect(parse(call("sendTransaction"), "solana")).toMatchObject({ code: -32601 });
  });

  it("sends on what it checked, not a second `method` key", () => {
    const sneaky = '{"jsonrpc":"2.0","id":1,"method":"eth_sendRawTransaction","method":"eth_call","params":[]}';
    const out = parseCalls(sneaky, "base");
    expect("body" in out && out.body).not.toContain("eth_sendRawTransaction");
  });

  it("sends on only the four JSON-RPC fields, so a `Method` key never reaches a provider", () => {
    const params = [{ to: "0x1", data: "0x2" }, "latest"];
    const clean = { jsonrpc: "2.0", id: "a", method: "eth_call", params };
    const sneaky = { ...clean, Method: "eth_sendRawTransaction", METHOD: "eth_sign", Params: ["0xf8"], extra: 1 };
    const sent = (body: unknown) => {
      const out = parse(body);
      return "body" in out ? JSON.parse(out.body) : out;
    };
    expect(sent(sneaky)).toEqual(clean);
    expect(sent([clean, sneaky])).toEqual([clean, clean]);
    expect(sent([sneaky])).toEqual([clean]);
    expect(sent({ id: 0, method: "eth_chainId" })).toEqual({ jsonrpc: "2.0", id: 0, method: "eth_chainId" });
  });

  it("keeps each chain family to its own methods", () => {
    expect(parse(call("getSlot"), "solana")).toMatchObject({ methods: ["getSlot"] });
    expect(parse(call("getSlot"), "base")).toMatchObject({ code: -32601 });
    expect(parse(call("eth_call"), "solana")).toMatchObject({ code: -32601 });
  });

  it("refuses what is not a JSON-RPC request", () => {
    for (const text of ["", "nope", "null", "[]", "{}", "[1]", '{"method":5}']) expect(parseCalls(text, "base")).toMatchObject({ code: -32600 });
    expect(parseCalls(" ".repeat(1_000_001), "base")).toMatchObject({ code: -32600 });
  });

  it("caps a batch at the chain's limit and at a minute's allowance", () => {
    expect(maxBatch("xlayer")).toBe(10);
    expect(maxBatch("base")).toBe(60);
    process.env.RPC_PROXY_CALLS_PER_MINUTE = "5";
    expect(parse(Array.from({ length: 6 }, (_, i) => call("eth_call", i)))).toMatchObject({ code: -32600 });
  });
});

it("no allowed method sends, signs or changes node state", () => {
  for (const m of [...EVM_METHODS, ...SOLANA_METHODS]) expect(m).not.toMatch(/send|sign(?!atures)|submit|debug|trace|admin|personal|miner|engine|^eth_new|Filter/i);
});
