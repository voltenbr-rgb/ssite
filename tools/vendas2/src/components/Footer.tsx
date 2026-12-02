import { C } from '../cfg';

/** Rodapé com copyright e links legais opcionais. */
export function Footer() {
  const terms = C.footer?.terms || '';
  const privacy = C.footer?.privacy || '';
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line/60 pb-24 pt-8 text-center text-sm text-muted md:pb-10">
      <div className="mx-auto w-full max-w-[1080px] px-5 sm:px-6">
        <p>© {year} {C.footer?.owner || C.brand?.name}. Todos os direitos reservados.</p>
        {(terms || privacy) && (
          <p className="mt-2 flex justify-center gap-4">
            {terms && <a href={terms} className="underline underline-offset-4 hover:text-ink">Termos de uso</a>}
            {privacy && <a href={privacy} className="underline underline-offset-4 hover:text-ink">Política de privacidade</a>}
          </p>
        )}
      </div>
    </footer>
  );
}
