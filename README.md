# AFHSearch API

[![Donate](https://img.shields.io/badge/Donate-PayPal-blue?style=flat-square)](https://paypal.me/fast0n) ![GitHub package.json version](https://img.shields.io/github/package-json/v/fast0n/afhsearch-api) [![License](https://img.shields.io/github/license/Fast0n/afhsearch-api)](https://github.com/Fast0n/afhsearch-api/blob/master/LICENSE)

## Run

Requires Node.js 18+.

```
npm install
npm start        # PORT env variable, default 3000
npm test         # parser tests, no network needed
```

## Methods

#### search

Search files - devices - developers on Androidfilehost.com

Parameters:

- search [required] - the name of the files/devices/developers
- type [required] - one of: `files`, `devices`, `developers`

Example Usage:

```
http://localhost:3000/?search=aosp&type=files
```

Returns a JSON array of objects. On upstream errors it returns HTTP 502 with `{"error": "..."}`.

#### files

- name
- url
- ndownload
- size
- upload_date

#### devices

- name
- codename
- url

#### developers

- name
- url

# Result
![JSON result](img/result.png)
