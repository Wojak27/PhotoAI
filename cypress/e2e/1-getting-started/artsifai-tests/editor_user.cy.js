/// <reference types="cypress" />

// Welcome to Cypress!
//
// This spec file contains a variety of sample tests
// for a todo list app that are designed to demonstrate
// the power of writing tests in Cypress.
//
// To learn more about how Cypress works and
// what makes it such an awesome testing tool,
// please read our getting started guide:
// https://on.cypress.io/introduction-to-cypress

import 'cypress-file-upload';
describe('User Editor test', () => {
  beforeEach(() => {
    // Cypress starts out with a blank slate for each test
    // so we must tell it to visit our website with the `cy.visit()` command.
    // Since we want to visit the same URL at the start of all our tests,
    // we include it in our beforeEach function so that it runs before each test
    cy.visit('http://localhost:3000')
  })

  // getTestElement, just the function here, but it's a Cypress command in our codebase
  function getTestElement(selector) {
    return cy.get(`[data-testid="${selector}"]`);
  }

  it("Test correct inspiration id", () => {

    cy.visit('/')
    cy.scrollTo("bottom")
    getTestElement('index_page_gallery_item').first().click()
    const getProjectID = (window) => window.store.getState().editor?.editorState?.projectID

    cy.window().pipe(getProjectID).should((e) => {
      expect(e).to.match(/_inspiration/)
    })
  })

  it("Test file upload", () => {

    //file to be uploaded path in project folder
    const p = 'test.jpg'
    const txt = 'test.txt'

    cy.server()
    cy.route('POST', '/backend/upload_image').as('upload_image')
    cy.route('POST', '/compute/predict').as('predict')
    cy.visit('/')
    cy.scrollTo("bottom")
    getTestElement('index_page_gallery_item').first().click()
    cy.get('#image-drop').attachFile(p)
    cy.get('#canvas-loader-container').should('exist')
    cy.wait('@upload_image', {timeout: 5000}).should((xhr) => {
      const getProjectID = (window) => window.store.getState().editor?.editorState?.projectID

      cy.window().pipe(getProjectID).should((e) => {
        expect(e).to.match(/bg/)
      })
      expect(xhr.status, 'successful POST').to.equal(200)
      expect(xhr.url, 'post url').to.match(/\/upload_image$/)
      cy.get('#canvas-loader-container').should('exist')
      // assert any other XHR properties
    })
    cy.wait('@predict', {timeout: 30000}).should((xhr) => {
      const getProjectID = (window) => window.store.getState().editor?.editorState?.projectID

      cy.window().pipe(getProjectID).should((e) => {
        expect(e).to.match(/bg/)
      })
      expect(xhr.status, 'successful POST').to.equal(200)
      expect(xhr.url, 'post url').to.match(/\/predict$/)
      cy.get('#canvas-loader-container').should('not.exist')
      // assert any other XHR properties
    })
  })

})

