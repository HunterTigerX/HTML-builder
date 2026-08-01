// 1. Импорт всех требуемых модулей
const fs = require("fs").promises;
const path = require("path");

async function copyDir() {
  try {
    const src = path.join(__dirname, "files");
    const target = path.join(__dirname, "files-copy");

    // Удаляем целевую папку (рекурсивно) и создаём заново
    await fs.rm(target, { recursive: true, force: true });
    await fs.mkdir(target, { recursive: true });

    // Рекурсивно копируем все файлы и папки
    async function copyRecursive(srcPath, targetPath) {
      const entries = await fs.readdir(srcPath, { withFileTypes: true });
      for (const entry of entries) {
        const srcFile = path.join(srcPath, entry.name);
        const targetFile = path.join(targetPath, entry.name);

        if (entry.isDirectory()) {
          // 3. Создание папки **files-copy** в случае если она ещё не существует
          await fs.mkdir(targetFile, { recursive: true });
          await copyRecursive(srcFile, targetFile);
        } else {
          // 4. Копирование файлов из папки **files** в папку **files-copy**
          await fs.copyFile(srcFile, targetFile);
        }
      }
    }

    // 2. Чтение содержимого папки **files**
    await copyRecursive(src, target);
  } catch (err) {
    console.log(err);
  }
}

copyDir();
