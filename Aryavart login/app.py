from flask import Flask, request, redirect, render_template_string
import os
import mysql.connector

app = Flask(__name__)

# MySQL connection
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password=os.getenv("ARYAVART_DB_PASSWORD", ""),
    database="aryavart"
)
cursor = db.cursor()

# Load HTML templates
login_form = open("login.html").read()
signup_form = open("signup.html").read()

# Login route
@app.route('/')
def login_page():
    return login_form

@app.route('/login', methods=['POST'])
def login():
    username = request.form['username']
    password = request.form['password']
    cursor.execute("SELECT * FROM users WHERE username=%s AND password=%s", (username, password))
    result = cursor.fetchone()
    if result:
        return f"<h2>Welcome, {username}!</h2>"
    else:
        return "<h3>Invalid username or password. Try again.</h3>"

# Signup route
@app.route('/signup', methods=['GET', 'POST'])
def signup():
    if request.method == 'GET':
        return signup_form
    else:
        username = request.form['username']
        password = request.form['password']
        cursor.execute("SELECT * FROM users WHERE username=%s", (username,))
        if cursor.fetchone():
            return "<h3>Username already exists. Try another.</h3>"
        cursor.execute("INSERT INTO users (username, password) VALUES (%s, %s)", (username, password))
        db.commit()
        return redirect('/')

if __name__ == '__main__':
    app.run(debug=True)
