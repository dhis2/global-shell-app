import { When, Then } from '@badeball/cypress-cucumber-preprocessor'
import { baseUrl } from '../common/index.js'

const logoutUrl = `${baseUrl}dhis-web-commons-security/logout.action`

const logoutButton = '[data-test="headerbar-profile-menu-logout"]'

Then('contains a button to log out the user', () => {
    cy.get(logoutButton).should((button) => {
        expect(button).to.be.visible
        expect(button).to.contain('Log out')
        // No link to the logout URL, which would allow logging out with a GET
        expect(button.find('a[href]')).to.have.length(0)
    })
})

When('there is no loading mask', () => {
    cy.get('[data-test="headerbar-profile-menu-loading-mask"]').should(
        'not.exist'
    )
})

When('the user clicks the button to log out', () => {
    // Stub the form submission so the test page does not navigate away
    cy.window().then((win) => {
        cy.stub(win.HTMLFormElement.prototype, 'submit').as('formSubmit')
    })
    cy.get(logoutButton).click()
})

Then('the user is logged out with a POST to the logout URL', () => {
    cy.get('@formSubmit').should((submit) => {
        expect(submit).to.have.been.calledOnce
        const form = submit.thisValues[0]
        expect(form.method).to.equal('post')
        expect(form.action).to.equal(logoutUrl)
    })
})

Then('a loading mask covers the screen', () => {
    cy.get('[data-test="headerbar-profile-menu-loading-mask"]').should(
        'be.visible'
    )
})

// Currently not working
When('clearSensitiveCaches is called', async () => {
    // Open caches to test 'clearSensitiveCaches':
    // A keepable cache
    await caches.open('workbox-precache-v2-asdf')
    // Other, potentially-sensitive cache
    await caches.open('test-cache')

    // Todo: wait for function to resolve (loading mask goes away?)
    const keys = await caches.keys()
    // Static asset caches are kept
    expect(keys).to.include('workbox-precache-v2-asdf')
    // Others are removed
    expect(keys).not.to.include('test-cache')
})
