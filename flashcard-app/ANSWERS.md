ANSWERS.md

1. How to Run
Requirements
Node.js v16 or higher is required to run this code

Steps to follow are as below:
1. Clone or unzip the project
cd flashcard-app (VS or any terminal you are using)
2. Then install the dependencies
npm install
3. Start the server
npm start
or
node server.js
4. Open in browser
http://localhost:3000
The database (flashcards.db) is created automatically on first run. Your data stays saved after restart.
To change portif required else port 3000 works fine too:
PORT=4000 node server.js


2. Stack Choice
Node.js + Express
I used because it is simple, lightweight, and works well for a REST API without extra setup.
sql.js (SQLite in JavaScript)
I used it instead of native SQLite libraries to avoid installation issues. It runs in pure JavaScript enviornment so npm install works on any system without errors or compilation.

A downside is that the database runs in memory and must be saved manually after changes.

Vanilla HTML, CSS, JavaScript
Used for frontend because the app is small and does not need React or any build tools. Everything runs directly in the browser.



3. One Edge Case
When New cards are created they are immediately due for review.
When a card is created, its due date is set to the current time. This means it appears in the review list right away.this is done because without this, new cards would not appear in the review queue and users might think the app is broken.
This ensures every new card is studied at least once before spaced repetition starts.

4. AI Usage
I used Chatgpt and Gemini to help understand and design parts of the project.
They 
Helped understand spaced repetition logic
Helped with sql.js persistence approach
Helped with basic CSS card flip animation

I did not copy code directly. I adjusted and tested everything to make it work properly in my project.
 At one point AI(Chatgpt) gave me colorful baground but no working buttons, I traced the issue in api.js where all CRUD operations depended on req.body values such as name, front, and back. The problem was that the request data was not being properly read by the server because JSON parsing was not consistently handled in the backend setup so i fixed it accordingly and also adjusted the pink theme to a more formal version. I had to change this output by Ai as my decks of flashcards were only being created but no CRUD operations or any other operation worked on them.I fixed this and ensured a proper request handling and adjustment of the API response logic so that every create, update, and delete operation returns the updated database state correctly.


5. Honest Gap
The database write process is not fully optimized.
Every change rewrites the full database file. This is fine for small data, but for big data it can become slow with the number of cards becoming larger.
A better approach would be using a native SQLite library with better write performance and support for batching. Also a better design can be implemented too