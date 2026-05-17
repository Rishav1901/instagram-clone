import React from 'react';
import { APP_NAME } from '../../constants/app';

const LINKS = ['About','Help','Press','API','Jobs','Privacy','Terms','Locations','Language','Meta Verified'];

export const Footer: React.FC = () => (
  <footer className="ig-footer">
    <nav className="ig-footer-links">
      {LINKS.map((l) => <a key={l} href="#s">{l}</a>)}
    </nav>
    <p style={{ margin: 0 }}>
      © {new Date().getFullYear()} {APP_NAME} from Meta
    </p>
  </footer>
);
