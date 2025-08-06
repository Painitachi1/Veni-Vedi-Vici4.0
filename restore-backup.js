const fs = require('fs');
const path = require('path');
const readline = require('readline');

const dataDir = path.join(__dirname, 'data');
const backupDir = path.join(__dirname, 'backups');

async function chooseBackup(backups) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  backups.forEach((b, i) => console.log(`${i + 1}. ${b}`));
  return new Promise(resolve => rl.question('Select backup number to restore: ', ans => {
    rl.close();
    resolve(backups[parseInt(ans, 10) - 1]);
  }));
}

async function restore() {
  try {
    if (!fs.existsSync(backupDir)) {
      console.log('No backups found.');
      return;
    }

    const backups = fs.readdirSync(backupDir).filter(f => fs.statSync(path.join(backupDir, f)).isDirectory());
    if (backups.length === 0) {
      console.log('No backups to restore.');
      return;
    }

    console.log('Available backups:');
    const selected = await chooseBackup(backups);
    if (!selected) {
      console.log('Invalid selection.');
      return;
    }

    const backupPath = path.join(backupDir, selected);
    ['users.json', 'transactions.json', 'orders.json', 'admin_logs.json'].forEach(file => {
      const src = path.join(backupPath, file);
      const dest = path.join(dataDir, file);
      fs.copyFileSync(src, dest);
    });

    console.log(`✅ Backup ${selected} restored successfully.`);
  } catch (err) {
    console.error('Restore failed:', err);
  }
}

restore();
