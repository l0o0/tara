<div align="center">
  <h1 align="center"><img class="center" src="./addon/chrome/content/icons/tara.png" alt="Icon">Tara</h1>
</div>

# Tara(_Taraxacum_)蒲公英

[中文文档](./README_zh-CN.md)

Tara is a Zotero add-on for backup and restore preferences, add-ons, translators, styles. You can keep the same settings between different Zotero or restore history settings from the backup.

Backup includes:

- Zotero preferences, include add-ons
- Zotero installed add-ons
- Zotero CSL styles
- Zotero translators
- Zotero locate，which is under Zotero directory

excludes：

1. Specific path in Zotero and add-ons
2. Zotero sync account information

# Usage

Download [xpi](https://github.com/l0o0/tara/releases) from release page.
After installation, open **Tools → Tara** in Zotero, or **Settings → Tara**.

1. **Create backup** saves a backup as an attachment under the Tara_Backup item.
2. **Export backup** writes a ZIP archive and the Tara installer to the configured export folder (Tara in the Zotero data directory by default).
3. **Import backup** opens an exported ZIP archive from disk on another installation.
4. **Restore backup** selects a previously created backup attachment from the library.

Select the categories to include under Settings → Tara.

# ❤Thanks

This add-on is proud to use [Zotero plugin template](https://github.com/windingwind/zotero-plugin-template) and [Zotero plugin scaffold](https://github.com/northword/zotero-plugin-scaffold).
