# 💒 Wedding Planner

A complete React-based wedding planning application that works offline and syncs automatically using GitHub as a backend. Perfect for couples planning their wedding together!

## ✨ Features

### 🏠 Dashboard
- **Countdown Timer**: Real-time countdown to your wedding day
- **Budget Summary**: Visual overview of spent vs. remaining budget
- **Task Progress**: Track completion status of all wedding tasks
- **RSVP Summary**: Quick overview of guest responses
- **Status Indicators**: Online/offline status and sync information

### 👥 Guest Management
- **Add/Edit/Delete Guests**: Complete guest list management
- **RSVP Tracking**: Track Yes/No/Pending responses
- **Meal Preferences**: Vegetarian, Non-vegetarian, Vegan, Jain options
- **Plus One Support**: Handle guest companions
- **Export to CSV**: Download guest list for external use
- **Notes & Special Requirements**: Store additional guest information

### 💰 Budget & Expenses
- **Total Budget Setting**: Set your overall wedding budget
- **Expense Categories**: Organize expenses by type (Venue, Catering, etc.)
- **Estimated vs. Actual**: Track planned vs. actual spending
- **Due Date Tracking**: Never miss a payment deadline
- **Visual Progress Bars**: See budget usage at a glance
- **Category Breakdown**: Analyze spending by expense type

### ✅ Tasks & Timeline
- **Task Management**: Create, edit, and delete wedding tasks
- **Priority Levels**: High, Medium, Low priority classification
- **Due Dates**: Set deadlines for each task
- **Categories**: Organize tasks by wedding aspect
- **Progress Tracking**: Mark tasks as complete
- **Overdue Alerts**: Visual indicators for late tasks
- **Filtering**: View all, pending, or completed tasks

### 🏢 Vendor Management
- **Vendor Database**: Store all vendor contact information
- **Service Categories**: Organize by service type
- **Status Tracking**: Confirmed, Pending, Cancelled
- **Payment Management**: Track advance payments and total amounts
- **Payment Status**: Pending, Partial, Paid
- **Contact Details**: Email, phone, and contact person

### ⚙️ Settings & Sync
- **GitHub Integration**: Connect to your repository
- **Offline Support**: Works without internet connection
- **Auto-sync**: Automatically syncs when back online
- **Conflict Resolution**: Simple last-write-wins strategy
- **Storage Management**: Monitor local storage usage
- **Connection Testing**: Verify GitHub configuration

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm
- GitHub account
- Git installed locally

### 1. Clone and Install
```bash
git clone <your-repo-url>
cd wedding-planner
npm install
```

### 2. Create GitHub Repository
1. Go to [GitHub.com](https://github.com) and create a new repository
2. Make it private (recommended for wedding data)
3. Clone it to your local machine
4. Copy the `data.json` file from this project to your repository
5. Commit and push the initial data

### 3. Generate GitHub Personal Access Token
1. Go to GitHub.com → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Give it a descriptive name like "Wedding Planner"
4. Select scopes: `repo` (full control of private repositories)
5. Click "Generate token" and **copy the token** (you won't see it again!)

### 4. Configure the App
1. Start the development server: `npm run dev`
2. Open the app in your browser
3. Go to Settings → GitHub Configuration
4. Enter your:
   - GitHub username (repository owner)
   - Repository name
   - Personal access token
   - Branch (usually "main")
5. Click "Test Connection" to verify
6. Click "Save Configuration"

### 5. Share with Partner
1. Give your partner access to the same GitHub repository
2. They can use the same configuration to access the app
3. All changes will sync automatically between both users

## 🏗️ Development

### Project Structure
```
wedding-planner/
├── src/
│   ├── components/          # React components
│   │   ├── Dashboard.jsx    # Main dashboard view
│   │   ├── Guests.jsx       # Guest management
│   │   ├── Budget.jsx       # Budget tracking
│   │   ├── Tasks.jsx        # Task management
│   │   ├── Vendors.jsx      # Vendor management
│   │   └── Settings.jsx     # App configuration
│   ├── context/             # React context
│   │   └── DataContext.jsx  # Data management & sync
│   ├── utils/               # Utility functions
│   │   ├── github.js        # GitHub API integration
│   │   └── storage.js       # LocalStorage management
│   ├── App.jsx              # Main app component
│   └── index.css            # Tailwind CSS styles
├── data.json                # Sample data structure
├── tailwind.config.js       # Tailwind configuration
└── package.json             # Dependencies
```

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## 🌐 Deployment to GitHub Pages

### 1. Build the Project
```bash
npm run build
```

### 2. Deploy to GitHub Pages
1. Go to your repository → Settings → Pages
2. Source: Deploy from a branch
3. Branch: Select `gh-pages` or `main`
4. Folder: `/ (root)` or `/docs`
5. Click "Save"

### 3. Automatic Deployment (Optional)
Add this to your `package.json`:
```json
{
  "scripts": {
    "deploy": "gh-pages -d dist"
  },
  "devDependencies": {
    "gh-pages": "^3.2.3"
  }
}
```

Then run:
```bash
npm install -D gh-pages
npm run deploy
```

## 🔧 Configuration

### GitHub Repository Setup
Your repository should contain:
- `data.json` - Main wedding data file
- Any other files you want to track

### Data Structure
The app expects `data.json` with this structure:
```json
{
  "weddingDate": "2025-02-08",
  "guests": [...],
  "budget": {...},
  "tasks": [...],
  "vendors": [...]
}
```

## 🔒 Security & Privacy

### GitHub Token Security
- **Never commit your token** to version control
- Store it securely and share it privately with your partner
- Consider using GitHub Apps for more secure access
- Regularly rotate your tokens

### Data Privacy
- Use private repositories for sensitive wedding information
- Be careful with guest contact details
- Consider what information you want to store

## 📱 Offline Functionality

### How It Works
1. **Online**: App syncs with GitHub repository
2. **Offline**: Changes stored in browser's localStorage
3. **Reconnection**: Automatically syncs pending changes
4. **Conflict Resolution**: Simple last-write-wins strategy

### Storage Limits
- localStorage typically limited to 5-10MB
- App shows storage usage in Settings
- Large guest lists may require cleanup

## 🐛 Troubleshooting

### Common Issues

#### "No access to repository"
- Check your Personal Access Token has `repo` scope
- Verify repository name and owner are correct
- Ensure repository is accessible to your account

#### "Connection failed"
- Verify your internet connection
- Check GitHub status at [status.github.com](https://status.github.com)
- Ensure token hasn't expired

#### "Sync not working"
- Check if you're online
- Verify GitHub configuration in Settings
- Try manual sync from Settings page

#### "Data not loading"
- Check browser console for errors
- Verify `data.json` exists in your repository
- Ensure file format is valid JSON

### Getting Help
1. Check browser console for error messages
2. Verify GitHub configuration
3. Test connection in Settings
4. Check repository permissions

## 🤝 Contributing

This is a personal wedding planning app, but if you find bugs or want to suggest improvements:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Built with [React](https://reactjs.org/) and [Vite](https://vitejs.dev/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Icons from [Emoji](https://emojipedia.org/)
- Fonts from [Google Fonts](https://fonts.google.com/)

---

**Happy Wedding Planning! 💕**

For support or questions, please open an issue in the repository.
