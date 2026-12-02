import { Catalogo } from './catalogo/Catalogo';

export function App() {
  return (
    <main>
      <h1>Feria Andina · Catálogo</h1>
      <Catalogo cooperativaId={1} />
    </main>
  );
}
