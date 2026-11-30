import { describe, expect, it } from "vitest";
import { listedAddresses } from "./pauInstanceKeys";

const VAULT = "0x45d91340B3B7B96985A72b5c678F7D9e8D664b62";
const addr = (n: number) => `0x${String(n).repeat(40)}`;

describe("listedAddresses", () => {
  it("keeps the contracts an instance uses and leaves out role holders, implementations and underlying assets", () => {
    const params: Record<string, [string, string | null]> = {
      "Token Address": [VAULT, null],
      "Underlying Asset Address": [addr(1), null],
      "Spark Vault v2 Implementation": [addr(2), null],
      "Default admin": [addr(3), null],
      Setter: [addr(4), null],
      Taker: [addr(5), null],
      "Allocator Role Address": [addr(6), null],
      "Owner Timelock Contract Address": [addr(7), null],
    };
    expect(listedAddresses({ name: "vault", params })).toEqual([VAULT.toLowerCase(), addr(7)]);
  });
});
