<div align="center">
  <h1 align="center"><img class="center" src="./addon/chrome/skin/default/tara.png" alt="Icon">Tara</h1>
</div>

# Tara(_Taraxacum_)蒲公英

一个用于备份和恢复 Zotero 配置的插件，可以用在不同电脑间同步 Zotero 配置，也可以同一电脑上恢复 Zotero 的历史配置。

可以备份的信息有：

- Zotero 配置，包括插件的配置信息
- Zotero 已安装插件
- Zotero CSL 引文格式文件，具体在Zotero 目录下 styles 文件夹
- Zotero 转换器在文件，具体在Zotero 目录下 translators 文件夹
- Zotero locate 信息，具体在Zotero 目录下 locate 文件夹

未纳入备份的信息有：

1. Zotero或插件中配置的目录路径
2. Zotero同步账号

# 使用方法

点击[链接](https://github.com/l0o0/tara/releases)下载最新插件安装文件(右键另存为)，打开 Zotero -> 工具 -> 插件，在插件窗口，点开右上方的齿轮图标，点击 Install Add-on From File，找到下载的插件安装包。本插件安装后无需重启Zotero即使用。

安装成功后，插件功能位于 Zotero 的 **工具 → 蒲公英**，也可在 **设置 → 蒲公英** 中直接操作。

1. **创建备份**：将 Zotero 配置信息保存为 Tara_Backup 条目的附件。
2. **导出备份**：在设置的备份目录（默认为 Zotero 数据目录下的 Tara）生成 ZIP 备份文件和 Tara 插件安装包。
3. **导入备份**：在另一台电脑安装 Tara 后，选择导出的 ZIP 文件恢复配置。
4. **恢复备份**：从当前文库的 Tara_Backup 条目选择以前创建的备份附件进行恢复。

在设置页选择需要备份或恢复的信息类别。

# ❤鸣谢

本插件使用了 [Zotero plugin template](https://github.com/windingwind/zotero-plugin-template) 及 [Zotero plugin scaffold](https://github.com/northword/zotero-plugin-scaffold)。
