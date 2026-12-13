import { promises as fs } from 'fs'
import yaml from 'js-yaml'
import * as theme from 'jsonresume-theme-local-onepageresume'
// import * as theme from 'jsonresume-theme-vikekh'
import puppeteer from 'puppeteer'
import { render } from 'resumed'

const yamlText = await fs.readFile('resume.sv.yaml', 'utf-8')
const resume = yaml.load(yamlText, { schema: yaml.JSON_SCHEMA })

await fs.writeFile('resume.sv.json', JSON.stringify(resume, null, 2) + '\n')

const html = await render(resume, theme)

await fs.writeFile('resume.sv.html', html)

const launchOptions = {}
const chromeCandidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`
].filter(Boolean)

for (const chromePath of chromeCandidates) {
    try {
        await fs.access(chromePath)
        launchOptions.executablePath = chromePath
        break
    } catch {}
}

const browser = await puppeteer.launch(launchOptions)

const page = await browser.newPage()

await page.setContent(html, { waitUntil: 'networkidle0' })
await page.pdf({
    path: 'resume.sv.pdf',
    format: 'a4',
    printBackground: true,
    preferCSSPageSize: true})
await browser.close()