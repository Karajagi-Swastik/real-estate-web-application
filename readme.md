# Project README

## Overview

This project is a full-stack backend application designed for user and property management. It includes secure authentication, account recovery, property listing management, media uploads, and a professional contact directory system.

---

# Features

## User Lifecycle Management

* User Signup with secure password hashing using **bcrypt**
* User Login with authentication support
* Profile Update functionality
* Account Deletion system with **Reason Tracking**
* Deleted accounts are stored separately for recovery purposes

## Account Recovery System

* Restores deleted users from the **Deleted Collection**
* Moves recovered accounts back into the active **User Collection**
* Helps maintain user history and recovery workflow

## Property/Post Management

Complete CRUD operations for property listings:

* Create Property Posts
* Read/View Listings
* Update Existing Listings
* Delete Property Listings

### Media Upload Support

* Multi-image/media upload support using **Multer**
* Uses **buffer storage** for handling uploaded files efficiently

## Contact Directory System

* Stores professional service contacts
* Image upload support for contact profiles
* Organized contact management functionality

---

# Tech Stack

* Node.js
* Express.js
* MongoDB
* Mongoose
* Multer
* bcrypt

---

# API Modules

## Authentication

* Signup
* Login
* Update Profile
* Delete Account

## Recovery

* Restore Deleted Accounts

## Property Management

* Add Property
* Update Property
* Delete Property
* Get Properties

## Contact Directory

* Add Contact
* Update Contact
* Delete Contact
* Get Contacts

---

# File Uploads

This project uses **Multer Buffer Storage** for:

* Property Images
* Contact/Profile Images

---

# Security

* Passwords hashed using **bcrypt**
* Environment variables managed using `.env`
* Secure user account handling

---



# Author
# Karajagi Swastik

Developed as a backend project for learning.
