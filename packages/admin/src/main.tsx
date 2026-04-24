import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

const Simple = ({ title }: { title: string }) => <div style={{ padding: 24 }}><h1>{title}</h1></div>;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Simple title='Dashboard' />} />
        <Route path='/patents' element={<Simple title='Patent List' />} />
        <Route path='/patents/:id' element={<Simple title='Patent Detail Viewer' />} />
        <Route path='/patents/:id/diff' element={<Simple title='Version Diff Viewer' />} />
        <Route path='/jobs' element={<Simple title='Job Queue Monitor' />} />
        <Route path='/attorney-profiles' element={<Simple title='Attorney Profiles' />} />
        <Route path='/rag' element={<Simple title='RAG Index Status' />} />
        <Route path='/audit-log' element={<Simple title='Audit Log Viewer' />} />
        <Route path='/settings' element={<Simple title='Settings' />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
