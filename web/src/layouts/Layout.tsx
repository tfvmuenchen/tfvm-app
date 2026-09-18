import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app">
      <header className="site-header">
        <NavLink to="/" className="brand">
          TFVM
        </NavLink>
        <nav>
          <NavLink to="/" end>
            Start
          </NavLink>
          <NavLink to="/news">News</NavLink>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        Tischfussballvereinigung München — Frontend-Vorschau
      </footer>
    </div>
  )
}
