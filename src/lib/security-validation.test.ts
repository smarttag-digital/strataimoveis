import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { crmQuerySchema, csvCell, imageFileKind, newLeadSchema, safeHttpsUrl } from "./security-validation";
describe("security boundaries", () => {
  test("rejects active-content tours and preserves HTTPS", () => {
    assert.equal(safeHttpsUrl("javascript:alert(1)"), null);
    assert.equal(safeHttpsUrl("data:text/html,<script>alert(1)</script>"), null);
    assert.equal(safeHttpsUrl("https://my.matterport.com/show/?m=example"), "https://my.matterport.com/show/?m=example");
  });
  test("validates email and lead name bounds", () => {
    assert.equal(newLeadSchema.safeParse({ name:"Cliente", email:"invalid" }).success, false);
    assert.equal(newLeadSchema.safeParse({ name:"x".repeat(201) }).success, false);
    assert.equal(newLeadSchema.safeParse({ name:"Cliente", email:"" }).success, true);
  });
  test("rejects invalid CRM dates and integer limits", () => {
    assert.equal(crmQuerySchema.safeParse({ since:"' OR 1=1", limit:100 }).success, false);
    for (const limit of [-1,0,501,1.5]) assert.equal(crmQuerySchema.safeParse({ since:null, limit }).success, false);
    assert.equal(crmQuerySchema.safeParse({ since:"2026-11-02T14:45:00Z", limit:500 }).success, true);
  });
  test("rejects SVG and HTML image content", () => {
    assert.equal(imageFileKind(new TextEncoder().encode("<svg onload='alert(1)'>")), null);
    assert.equal(imageFileKind(new TextEncoder().encode("<html>")), null);
    assert.equal(imageFileKind(new Uint8Array([137,80,78,71,13,10,26,10])), "png");
  });
  test("neutralizes spreadsheet formulas and escapes quotes in every CSV field", () => {
    for (const input of ["=HYPERLINK(\"https://example.com\")", "+1", "-1", "@SUM(1)", "\t=1", "\r=1"]) {
      assert.ok(csvCell(input).startsWith('"\''));
    }
    assert.equal(csvCell('João "Silva"'), '"João ""Silva"""');
  });
});