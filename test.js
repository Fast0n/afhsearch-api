// Test dei parser con un HTML di esempio (senza rete)
const assert = require("assert");
const cheerio = require("cheerio");
const { _parsers } = require("./server");

const html = `
<section class="search-files"><ul class="list-group">
  <li><h3><a href="/?fid=1">rom-a.zip</a></h3>
    <div class="row"><div class="file-attr"><span class="file-attr-value">12<br>downloads</span></div>
    <div class="file-attr"><span class="file-attr-value">1.1GB<br>size</span></div>
    <div class="file-attr"><span class="file-attr-value">Apr 14, 2020<br>date</span></div></div></li>
  <li><h3><a href="/?fid=2">rom-b.zip</a></h3>
    <div class="row"><div class="file-attr"><span class="file-attr-value">3<br>downloads</span></div>
    <div class="file-attr"><span class="file-attr-value">400MB<br>size</span></div>
    <div class="file-attr"><span class="file-attr-value">Apr 15, 2020<br>date</span></div></div></li>
</ul></section>
<section class="search-devices"><div><div><h4>Pixel 7</h4><h6>panther</h6><p><a href="/?w=files&flid=1">x</a></p></div></div></section>
<section class="search-developers"><div><div><h4><a href="/user/?w=settings-dev&uid=9">dev</a></h4></div></div></section>`;

const $ = cheerio.load(html);
const files = _parsers.files($);
assert.strictEqual(files.length, 2);
assert.deepStrictEqual(files[1], {
  name: "rom-b.zip", url: "https://androidfilehost.com/?fid=2",
  ndownload: "3", size: "400MB", upload_date: "Apr 15, 2020"
});
const devices = _parsers.devices($);
assert.deepStrictEqual(devices[0], { name: "Pixel 7", codename: "panther", url: "https://androidfilehost.com/?w=files&flid=1" });
const devs = _parsers.developers($);
assert.strictEqual(devs[0].name, "dev");
console.log("ok");
