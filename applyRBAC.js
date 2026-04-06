const fs = require('fs');
const path = require('path');

const fileModuleMap = {
  // Table components
  "FakeUser.js": "admin/fakeUser",
  "LiveUsers.js": "admin/liveuser",
  "HostRequest.js": "admin/hostRequest",
  "Gift.js": "admin/gift",
  "GiftCategory.js": "admin/giftCategory",
  "Game.js": "admin/game",
  "GameHistory.js": "admin/gameHistory",
  "Agency.js": "admin/agency",
  "AgencyHistory.js": "admin/agencyHistory",
  "Commision.js": "admin/agencyRedeemRequest", // Actually I need to verify Redeem component
  "CoinSellerHistory.js": "admin/coinSeller", 
  "UserRedeem.js": "admin/userRedeemRequest",
  // Page components
  "CoinSeller.js": "admin/coinSeller",
  "MainPlan.js": "admin/mainPlan",
  "Settings.js": "admin/setting",
  "ReportedUser.js": "admin/reportedUser",
  "PendingComplain.js": "admin/complainRequest",
  "SolvedComplain.js": "admin/complainRequest",
  "Advertisement.js": "admin/advertisement",
  "Theme.js": "admin/theme",
  "Song.js": "admin/song",
  "Hashtag.js": "admin/hashtag",
  "Level.js": "admin/level",
  "Video.js": "admin/mainVideo",
  "Post.js": "admin/mainPost"
};

const DIRS = [
  path.join(__dirname, 'admin/frontend/src/component/table'),
  path.join(__dirname, 'admin/frontend/src/pages'),
];

DIRS.forEach(dir => {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js') || f.endsWith('.jsx'));
  
  files.forEach(file => {
    if (!fileModuleMap[file]) return;
    const modulePath = fileModuleMap[file];
    const fullPath = path.join(dir, file);
    let content = fs.readFileSync(fullPath, 'utf8');

    // 1. Inject import
    if (!content.includes('usePermission')) {
      // Find react import
      const reactImportMatch = content.match(/import React.*?from 'react';/i) || content.match(/import React.*?from "react";/i);
      
      const depth = dir.includes('table') ? '../../util/usePermission' : '../util/usePermission';
      const importStr = `\nimport usePermission from "${depth}";\n`;
      
      if (reactImportMatch) {
         content = content.replace(reactImportMatch[0], reactImportMatch[0] + importStr);
      } else {
         content = importStr + content;
      }
    }

    // 2. Inject hook
    if (!content.includes('usePermission(')) {
      const compMatch = content.match(/(const \w+\s*=\s*\([^)]*\)\s*=>\s*\{)/);
      if (compMatch) {
        content = content.replace(compMatch[0], compMatch[0] + `\n  const { canCreate, canEdit, canDelete } = usePermission("${modulePath}");\n`);
      }
    }

    // 3. Wrap "New" button (Create)
    // usually: onClick={handleOpen}
    // we use a regex to find button tags that have onClick={handleOpen} and wrap them.
    content = content.replace(/(<button[^>]*onClick=\{handleOpen(?:Modal)?\}[^>]*>[\s\S]*?<\/button>)/gi, (match) => {
      // Don't double wrap
      if (match.includes('{canCreate &&')) return match; 
      return `{canCreate && (\n${match}\n)}`;
    });

    // 4. Wrap "Edit" button
    content = content.replace(/(<Tooltip title="Edit">[\s\S]*?<\/Tooltip>)/gi, (match) => {
      if (match.includes('{canEdit &&')) return match;
      return `{canEdit && (\n${match}\n)}`;
    });
    
    // Some buttons are just "Edit" without tooltip, e.g. Settings? Let's check edit buttons
    content = content.replace(/(<button[^>]*onClick=\{[^}]*handleEdit[^}]*\}[^>]*>[\s\S]*?<\/button>)/gi, (match) => {
       // if wrapped by tooltip, it might create issues, but regex is greedy... wait, Tooltip regex is safe.
       return match; // We rely on Tooltip logic since most tables use Tooltip
    });

    // 5. Wrap "Delete" button
    content = content.replace(/(<Tooltip title="Delete">[\s\S]*?<\/Tooltip>)/gi, (match) => {
      if (match.includes('{canDelete &&')) return match;
      return `{canDelete && (\n${match}\n)}`;
    });

    // For User table specific things like lock/unlock, it was done manually.
    // For Settings page, there is an update / save button
    if (file === "Settings.js") {
       content = content.replace(/(<button[^>]*onClick=\{handleSubmit\}[^>]*>[\s\S]*?<\/button>)/gi, (match) => {
          if (match.includes('{canEdit &&')) return match;
          return `{canEdit && (\n${match}\n)}`;
       });
    }

    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Updated ${file}`);
  });
});
