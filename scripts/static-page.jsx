import React from 'react'
import {renderToString} from 'react-dom/server'
import {StaticRouter} from 'react-router-dom'
import App from '../src/App'
import Catalog from '../src/Catalog'
import Experience from '../src/Experience'
export function renderPage(path){
 return renderToString(<StaticRouter location={path}><App CatalogView={Catalog} ExperienceView={Experience}/></StaticRouter>)
}
