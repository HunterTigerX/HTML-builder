// 1. Импорт всех требуемых модулей
const fsPromise = require("fs").promises;
const path = require("path");

function functionPath(...segments) {
  const parts = segments.flat();
  return path.join(__dirname, ...parts);
}

let componentsArray = [];
let count = 0;

//1. Создаёт папку  **project-dist**.
async function createDir(dir) {
  await fsPromise.mkdir(dir, { recursive: true });
}

async function clearDir(dir) {
  try {
    await fsPromise.rm(dir, { recursive: true, force: true });
  } catch (err) {}
}

// 7. Использовать скрипт из задания **04-copy-directory** для переноса папки **assets** в папку project-dist
// 4. Копирует папку **assets** в **project-dist/assets**
async function copyAssets() {
  const files = await fsPromise.readdir(functionPath(Array.from(arguments)), {
    withFileTypes: true,
  });
  for (const file of files) {
    if (!file.isDirectory()) {
      const srcFile = `${functionPath(...Array.from(arguments), file.name)}`;
      const targetFile = `${functionPath("project-dist", ...Array.from(arguments), file.name)}`;
      await fsPromise.copyFile(srcFile, targetFile);
    } else if (file.isDirectory()) {
      const targetPath = functionPath(
        "project-dist",
        ...Array.from(arguments),
        file.name,
      );
      await fsPromise.mkdir(targetPath, { recursive: true });
      await copyAssets(...Array.from(arguments), file.name);
    }
  }
}

// 6. Использовать скрипт написанный в задании **05-merge-styles** для создания файла **style.css**
// 3. Собирает в единый файл стили из папки **styles** и помещает их в файл **project-dist/style.css**.
async function mergeStyles(folder) {
  const dest = functionPath("project-dist", "style.css");
  await fsPromise.unlink(dest).catch(() => {});
  await fsPromise.appendFile(dest, "");
  const files = await fsPromise.readdir(functionPath(folder), {
    withFileTypes: true,
  });
  for (const file of files) {
    await checkExtension(file, dest);
  }
}

async function checkExtension(file, dest) {
  if (!file.isDirectory()) {
    const filePath = path.parse(file.name);
    const isCss = `${filePath.ext}` === ".css";
    if (isCss) {
      const css = filePath.base;
      await writeToCss(css, dest);
    }
  }
}

async function writeToCss(css, dest) {
  const readStream = await fsPromise.readFile(
    functionPath("styles", css),
    "utf8",
  );
  await fsPromise.appendFile(dest, readStream);
}

async function fillComponentsArray(components) {
  const filePath = functionPath(components);
  const files = await fsPromise.readdir(filePath, { withFileTypes: true });
  for (const file of files) {
    if (!file.isDirectory()) {
      let filePath = functionPath(components, file.name);
      let fileExt = path.extname(filePath);
      if (fileExt === ".html") {
        let fileName = path.basename(filePath, fileExt);
        componentsArray.push(fileName);
      }
    }
  }
}

// 2. Прочтение и сохранение в переменной файла-шаблона
// 3. Нахождение всех имён тегов в файле шаблона
// 4. Замена шаблонных тегов содержимым файлов-компонентов
// 5. Запись изменённого шаблона в файл **index.html** в папке **project-dist**
// 2. Заменяет шаблонные теги в файле **template.html** с названиями файлов из папки components (пример:```{{section}}```) на содержимое одноимённых компонентов и  сохраняет результат в **project-dist/index.html**.
async function readTemplate(template) {
  const filePath = functionPath(template);

  let readStream = await fsPromise.readFile(filePath, "utf8");

  for (const element of componentsArray) {
    const htmlCodePath = functionPath("components", `${element}.html`);
    const data = await fsPromise.readFile(htmlCodePath, "utf8");
    readStream = readStream.replaceAll(`{{${element}}}`, data);
  }

  await fsPromise
    .unlink(functionPath("project-dist", "index.html"))
    .catch(() => {});
  await fsPromise.writeFile(
    functionPath("project-dist", "index.html"),
    readStream,
  );
}

async function createPage() {
  await clearDir(functionPath("project-dist"));
  await createDir(functionPath("project-dist"));
  await copyAssets("assets");
  await mergeStyles("styles");
  await fillComponentsArray("components");
  await readTemplate("template.html");
}

createPage();
