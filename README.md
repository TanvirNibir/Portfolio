# Portfolio Website

Portfolio of Tanvir Nibir, built with React and Vite. Black and violet, with glass cards and motion.

## 🌐 Live Demo

**Visit the live website:** [https://portfolio-pied-xi-xl1k3y25ca.vercel.app/](https://portfolio-pied-xi-xl1k3y25ca.vercel.app/)

## ✨ Features

- Animated sound-wave hero that follows the cursor
- Interactive OpenSound demo that builds real Sony headphone packets
- Tool bubbles that drift, collide and move away from the cursor
- Skills linked to the projects that use them
- Screen gallery for every project, with click to enlarge
- WeClean screens side by side on Android and iOS
- Contact form that sends to your inbox through Web3Forms
- Respects the reduced-motion setting

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/TanvirNibir/Portfolio.git
cd Portfolio
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## 🎨 Customization

- **Projects**: `src/data/projects.js`
- **Skills**: `src/data/skills.js`
- **Email, social links, credits and grade**: `src/data/profile.js`
- **Contact form**: put a free [Web3Forms](https://web3forms.com) access key in `formKey` in `src/data/profile.js`. Without one, the form opens the visitor's email app.
- **Page titles, descriptions, link previews and site address**: `src/data/pages.js` (preview image: `public/preview.jpg`)
- **CV**: replace `public/cv/Tanvir-Nibir-CV.pdf`, keeping the file name
- **Bio**: `src/pages/AboutPage.jsx`
- **Colours and layout**: `src/index.css`

## 📁 Project Structure

```
├── public/images/     Photos and project screenshots
├── src/
│   ├── components/    Header, footer, cards, animations, packet demo
│   ├── data/          Projects, skills and profile content
│   ├── lib/           OpenSound packet encoder
│   ├── pages/         One file per route
│   └── index.css      All styles
├── index.html
├── page-meta.js       Writes titles, link previews and the sitemap at build time
├── vite.config.js
└── vercel.json
```

## 🛠️ Technologies Used

- **React 18**
- **Vite**
- **React Router**
- **Framer Motion** and **Lucide**
- **Sora** and **Manrope**, self-hosted through Fontsource

## 📦 Deployment

This project is deployed on [Vercel](https://vercel.com). The deployment is configured via `vercel.json`.

To deploy:
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Vercel will automatically deploy on every push to the main branch

## 📝 License

MIT

## 👤 Author

**Tanvir Nibir**
- GitHub: [@TanvirNibir](https://github.com/TanvirNibir)
- LinkedIn: [tanvirnibir](https://www.linkedin.com/in/tanvirnibir/)
- Email: tanvir.nibir@metropolia.fi
