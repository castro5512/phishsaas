const PhishingPage = require("../models/PhishingPage");

exports.list = async (req, res) => {
  try {
    const pages = await PhishingPage.list();
    res.json(pages);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getTemplate = async (req, res) => {
  const { type } = req.params;
  const html = PhishingPage.getTemplate(type);
  res.json({ html });
};

exports.create = async (req, res) => {
  try {
    const { name, type, html_content } = req.body;
    if (!name || !type) return res.status(400).json({ error: "name and type required" });
    const id = await PhishingPage.create({ name, type, html_content, created_by: req.user.id });
    res.json({ id, message: "Page created" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, html_content } = req.body;
    const page = await PhishingPage.getById(id);
    if (!page) return res.status(404).json({ error: "Page not found" });
    await PhishingPage.update(id, { name: name || page.name, html_content: html_content || page.html_content });
    res.json({ message: "Updated" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const page = await PhishingPage.getById(req.params.id);
    if (!page) return res.status(404).json({ error: "Not found" });
    res.json(page);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await PhishingPage.delete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
