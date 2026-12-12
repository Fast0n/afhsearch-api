const express = require("express");
const cheerio = require("cheerio");

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = "https://androidfilehost.com";
const TYPES = ["files", "devices", "developers"];

const HELP = {
  STATUS: "1",
  CODE: "200",
  MESSAGE: "For help, go here -> https://github.com/Fast0n/afhsearch-api",
  DATA: [],
  TOTALS: []
};

const HEADERS = {
  accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
};

const text = (el) => el.text().trim();

// Ogni parser restituisce un array di oggetti (prima devices/developers
// restituivano array vuoti perché le proprietà erano messe su degli array)
function parseFiles($) {
  const list = $("section.search-files ul.list-group");
  const links = list.find("h3 a");
  // download, dimensione e data arrivano in sequenza, tre valori per file
  const attrs = list
    .find("div.row div.file-attr span.file-attr-value")
    .map((_, el) => ($(el).html() || "").split("<br>")[0].trim())
    .get();
  return links
    .map((i, el) => ({
      name: text($(el)),
      url: BASE_URL + $(el).attr("href"),
      ndownload: attrs[i * 3] || "",
      size: attrs[i * 3 + 1] || "",
      upload_date: attrs[i * 3 + 2] || ""
    }))
    .get();
}

function parseDevices($) {
  const names = $("section.search-devices div div h4").map((_, el) => text($(el))).get();
  const codenames = $("section.search-devices div div h6").map((_, el) => text($(el))).get();
  const urls = $("section.search-devices div div p a").map((_, el) => $(el).attr("href")).get();
  return names.map((name, i) => ({
    name,
    codename: codenames[i] || "",
    url: BASE_URL + (urls[i] || "")
  }));
}

function parseDevelopers($) {
  return $("section.search-developers div div h4 a")
    .map((_, el) => ({ name: text($(el)), url: BASE_URL + $(el).attr("href") }))
    .get();
}

const PARSERS = { files: parseFiles, devices: parseDevices, developers: parseDevelopers };

app.get("/", async (req, res) => {
  const search = req.query.search;
  const type = String(req.query.type || "").toLowerCase();

  if (!search || !TYPES.includes(type)) {
    return res.json(HELP);
  }

  const url = new URL(BASE_URL + "/");
  url.searchParams.set("w", "search");
  url.searchParams.set("s", search);
  url.searchParams.set("type", type);

  try {
    const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(20000) });
    if (!response.ok) {
      return res.status(502).json({ error: `Android File Host HTTP ${response.status}` });
    }
    const $ = cheerio.load(await response.text());
    res.json(PARSERS[type]($));
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Android File Host non raggiungibile" });
  }
});

module.exports = app;
module.exports._parsers = PARSERS;

if (require.main === module) {
  app.listen(PORT, () => console.log(`afhsearch-api in ascolto sulla porta ${PORT}`));
}
