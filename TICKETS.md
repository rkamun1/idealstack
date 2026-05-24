TICKET 1: Create the app home screen
What to build: Build the main screen the user sees when they open IdeaStack.
Details:

* Show the app name: **IdeaStack**
* Show a short purpose line: **Capture and organise your app ideas**
* Add a clear **Add New Idea** button
* Leave space below for saved idea cards

TICKET 2: Create the empty ideas message
What to build: Show a helpful message when the user has not saved any ideas yet.
Details:

* Show the message: **No ideas saved yet**
* Show the text: **Add your first app idea to get it out of your head**
* Show the **Add New Idea** button near the message
* Hide this message once at least one idea has been saved

TICKET 3: Create the add idea screen
What to build: Build a screen where the user can enter a new app idea.
Details:

* Add a page title: **Add New Idea**
* Add a short instruction line: **Save enough detail to act on this idea later**
* Add a **Save Idea** button
* Add a way to return to the home screen without saving

TICKET 4: Add the idea name field
What to build: Add a field where the user enters the name of their app idea.
Details:

* Label the field: **Idea name**
* Use placeholder text: **Example: IdeaStack**
* Make this field required
* Show a simple error if the user tries to save without entering a name

TICKET 5: Add the target user field
What to build: Add a field where the user enters who the app idea is for.
Details:

* Label the field: **Who is it for?**
* Use placeholder text: **Example: People with too many app ideas**
* Make this field required
* Show a simple error if the user tries to save without entering this

TICKET 6: Add the problem field
What to build: Add a field where the user enters the problem the app solves.
Details:

* Label the field: **Problem**
* Use placeholder text: **Example: Their ideas are scattered everywhere**
* Make this field required
* Allow enough space for a short paragraph

TICKET 7: Add the first feature field
What to build: Add a field where the user enters the first feature to build.
Details:

* Label the field: **First feature**
* Use placeholder text: **Example: Save an app idea as a clear card**
* Make this field required
* Keep the field focused on one main feature only

TICKET 8: Add the notes field
What to build: Add an optional field where the user can enter extra notes about the idea.
Details:

* Label the field: **Notes**
* Use placeholder text: **Add any extra thoughts**
* Make this field optional
* Allow longer text than the other fields

TICKET 9: Save a new idea
What to build: Make the app save the idea when the user taps **Save Idea**.
Details:

* Save the idea name
* Save who the idea is for
* Save the problem
* Save the first feature
* Save any notes
* Set the idea as **not ready to build** by default

TICKET 10: Return to the home screen after saving
What to build: After an idea is saved, send the user back to the home screen.
Details:

* Clear the form after saving
* Show the newly saved idea on the home screen
* Do not create a duplicate idea when the user returns
* Keep the saved idea visible

TICKET 11: Show saved ideas as cards
What to build: Display each saved idea as a clear card on the home screen.
Details:

* Show the idea name at the top of the card
* Show who the idea is for
* Show the problem it solves
* Show the first feature
* Keep the card easy to scan

TICKET 12: Show notes inside the idea card
What to build: Show the idea notes on the saved idea card when notes exist.
Details:

* Only show the notes section if the user entered notes
* Label the section: **Notes**
* Keep the notes below the main idea details
* Do not show an empty notes area

TICKET 13: Add the ready to build action
What to build: Let the user mark an idea as ready to build.
Details:

* Add a **Mark as ready to build** button on each idea card
* When clicked, update that idea’s status
* Show a clear **Ready to build** label on the card
* Keep the idea saved after it is marked

TICKET 14: Allow only one ready to build idea
What to build: Make sure only one idea can be marked as ready to build at a time.
Details:

* If the user marks one idea as ready, remove the ready status from any other idea
* Show the **Ready to build** label only on the selected idea
* Keep all other ideas visible as normal cards
* Do not delete or hide any ideas

TICKET 15: Keep saved ideas after closing the app
What to build: Make saved ideas stay available when the user leaves and comes back.
Details:

* Store saved ideas on the user’s device or app storage
* Load saved ideas when the app opens
* Keep the ready to build status saved
* Show the empty message only when there are no saved ideas

TICKET 16: Test the full first version flow
What to build: Check that the full first version works from start to finish.
Details:

* Confirm the user can open the app and see the home screen
* Confirm the user can add a new idea
* Confirm required fields show errors when empty
* Confirm the saved idea appears as a card
* Confirm the user can mark one idea as ready to build
* Confirm saved ideas remain visible after leaving and returning
