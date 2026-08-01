// 1. Импорт всех требуемых модулей
const fs = require("fs").promises;
const path = require("path");

const functionPath = (folder, name = "") => {
  return path.join(__dirname, folder, name);
};

// 3. Чтение содержимого папки **styles**
async function createNewCss(name) {
  await fs.unlink(functionPath("project-dist", name)).catch(() => {});
  await fs.writeFile(functionPath("project-dist", name), "");
}

// 4. Проверка является ли объект файлом и имеет ли файл нужное расширение
async function mergeCss(dest) {
  const files = await fs.readdir(functionPath(dest), { withFileTypes: true });
  for (const file of files) {
    await checkExtension(file, dest);
  }
}

async function checkExtension(file, dest) {
  const filePath = path.parse(file.name);
  const isCss = `${filePath.ext}` === ".css";
  if (!file.isDirectory() && isCss) {
    const data = await fs.readFile(functionPath(dest, file.name), "utf8");
    await fs.appendFile(functionPath("project-dist", "bundle.css"), data);
  }
}

async function createFolder(name) {
  await fs.mkdir(functionPath(name), { recursive: true });
}

async function runTask() {
  await createFolder(`project-dist`);
  await createNewCss(`bundle.css`);
  await mergeCss("styles");
}

runTask().catch(console.error);
