// Componentes de base do protótipo (cartão, cabeçalho, botão, aviso) e rotas.
import type {ButtonHTMLAttributes, ReactNode} from 'react';
export {Link, NavLink, Route, Routes, useLocation} from 'react-router-dom';

export function FileCard({width = 'fluid', lang, children}: {width?: 'fluid' | 'narrow'; lang?: string; children: ReactNode}) {
  return <main className={'file-card file-card-' + width} lang={lang}>{children}</main>;
}

export function Header({title, fact, intro}: {title: string; fact?: string; intro?: string}) {
  return (
    <header className="file-header">
      {fact && <p className="file-fact">{fact}</p>}
      <h1 className="file-title">{title}</h1>
      {intro && <p className="file-intro">{intro}</p>}
    </header>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
  pill?: boolean;
  selected?: boolean;
};
export function FileButton({variant = 'primary', pill, selected, className, type = 'button', ...rest}: ButtonProps) {
  const names = ['file-button', 'file-button-' + variant, pill && 'file-button-pill', selected && 'is-selected', className];
  return <button type={type} className={names.filter(Boolean).join(' ')} {...rest} />;
}

export function Callout({title, tone = 'info', children}: {title: string; tone?: 'info' | 'warning'; children: ReactNode}) {
  return (
    <div className={'file-callout file-callout-' + tone} role="note">
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  );
}

export function Closing({children}: {children: ReactNode}) {
  return <p className="file-closing">{children}</p>;
}
