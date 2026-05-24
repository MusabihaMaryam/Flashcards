Flashcard Studio
A flashcard web app with spaced repetition. Create decks, add cards, and review them based on how well you remember them.

How to Run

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

Some of the Features

- Create, update, delete decks and flashcards CRUD operations as required
- Spaced repetition review system
- Cards scheduled based on performance (Forgot, Hard, Easy)
- Flip card animation in review mode
- Keyboard shortcuts (Space to flip, Escape to close)
- Due cards tracking system


Stack
Backend: Node.js + Express
Database: SQLite using sql.js
Frontend: HTML, CSS, JavaScript (no framework, no build step)


Project Structure/Order in VS or anyother application used
flashcard-app/
server.js
db/
database.js
node_modules
routes/
api.js
public/
index.html
flashcards.db
package.json