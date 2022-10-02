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
describe('General functionality test', () => {
  beforeEach(() => {
    // Cypress starts out with a blank slate for each test
    // so we must tell it to visit our website with the `cy.visit()` command.
    // Since we want to visit the same URL at the start of all our tests,
    // we include it in our beforeEach function so that it runs before each test
    cy.visit('http://localhost:3000')
    cy.wait(1000)
  })

  it('Scrolls from top to bottom and back', () => {
    // We use the `cy.get()` command to get all elements that match the selector.
    // Then, we use `should` to assert that there are two matched items,
    // which are the two default items.
    cy.scrollTo("bottom")
    cy.scrollTo("top")
  })

  it('Visit base url', () => {
    cy.visit('/') // visits the baseUrl
    cy.visit('http://localhost:3000') // specify full URL if baseUrl is null or the domain is different the baseUrl
  })

  it('Visit gallery', () => {
  })

  it('Visit about', () => {
    cy.visit('/about')
  })

  it('Visit cart', () => {
    cy.visit('/checkout')
  })

  it('Check if cart is empty', () => {
    cy.visit('/checkout')
    cy.get('#empty-cart-button').should('exist')
  })

  it("Check if explore inspirations directs to gallery", () => {
    cy.visit('/')
    cy.get('#explore-inspirations-btn').focus().click()
    cy.url().should('include', '/gallery')
    cy.visit('/')
    cy.get("#go-to-gallery-btn").scrollIntoView().focus().click()
    cy.url().should('include', '/gallery')
  })


  // getTestElement, just the function here, but it's a Cypress command in our codebase
  function getTestElement(selector) {
    return cy.get(`[data-testid="${selector}"]`);
  }

  it("Text go to editor button", () => {
    cy.visit('/')
    getTestElement('index_page_gallery_item').first().click()
    cy.location('pathname').should('eq', '/')
  })
})
