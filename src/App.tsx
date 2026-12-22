import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStateProvider } from './context/AppStateContext';
import { I18nProvider } from './i18n';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CharactersPage } from './pages/CharactersPage';
import { CharacterDetailPage } from './pages/CharacterDetailPage';
import { EmblemsPage } from './pages/EmblemsPage';
import { EmblemDetailPage } from './pages/EmblemDetailPage';
import { SkillsPage } from './pages/SkillsPage';
import { GiftsPage } from './pages/GiftsPage';
import { ClassesPage } from './pages/ClassesPage';
import { ItemsPage } from './pages/ItemsPage';
import { ToolsPage } from './pages/ToolsPage';
import { MaddeningGuidePage } from './pages/MaddeningGuidePage';

function renderLocaleBranch(prefix: '' | '/ja' | '/en') {
  const base = prefix || '/';
  return (
    <Route key={base} path={base} element={<Layout />}>
      <Route index element={<HomePage />} />
      <Route path="maddening" element={<MaddeningGuidePage />} />
      <Route path="character" element={<CharactersPage />} />
      <Route path="character/:id" element={<CharacterDetailPage />} />
      <Route path="emblem" element={<EmblemsPage />} />
      <Route path="emblem/:id" element={<EmblemDetailPage />} />
      <Route path="skill" element={<SkillsPage />} />
      <Route path="gift" element={<GiftsPage />} />
      <Route path="class" element={<ClassesPage />} />
      <Route path="item" element={<ItemsPage />} />
      <Route path="tools" element={<ToolsPage />} />
    </Route>
  );
}

export function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <I18nProvider>
          <Routes>
            {renderLocaleBranch('')}
            {renderLocaleBranch('/ja')}
            {renderLocaleBranch('/en')}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </I18nProvider>
      </BrowserRouter>
    </AppStateProvider>
  );
}

export default App;
