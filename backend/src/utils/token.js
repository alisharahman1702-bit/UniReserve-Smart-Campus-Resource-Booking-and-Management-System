import jwt from "jsonwebtoken";

// Create a signed JWT that stores only the user id. The role is always
// re-read from the database on each request, so a stolen/old token can
// never grant a role the account does not currently have.
export const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};
