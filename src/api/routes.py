"""
This module takes care of starting the API Server, Loading the DB and Adding the endpoints
"""
from flask import Flask, request, jsonify, url_for, Blueprint
from api.models import db, User, Task, RevokedToken
from api.utils import password_security_check, set_password, check_password
from flask_cors import CORS
from b64 import b64encode
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity, get_jwt
from datetime import timedelta

import os
api = Blueprint('api', __name__)

CORS(api)

@api.route('/register', methods=['POST'])
def handle_register():
    data = request.json
    email = data.get("email", None)
    username = data.get("username", None)
    password = data.get("password", None)

    if email or password or username is None:
        return jsonify({"msg":"data is missing"}), 400
    
    username = User.query.filter_by(username =username).one_or_none()
    if username is not None:
        return jsonify({"msg": "this username is already registered"}), 400
    
    email = User.query.filter_by(email =email).one_or_none()
    if email is not None:
        return jsonify({"msg": "this username is already registered"}), 400
    
    if password_security_check(password) == False:
        return jsonify({"msg":"the password is not secure"}), 400
    
    salt = b64encode(os.urandom(32)).decode("utf-8")
    password = set_password(password,salt)
    
    user = User(email =email,password = password, username = username , salt = salt)
    db.session.add(user)
    try:
        db.session.commit()
        return jsonify({"msg":"User created"}), 201
    except Exception as error:
        db.session.rollback()
        return jsonify({"Error": f"{error.args}"}),500



@api.route('/login', methods=['POST'])
def handle_login():
    data = request.json
    email = data.get("email", None)
    password = data.get("password", None)
    username = data.get("username", None)

    if email and username is None or password is None:
        if email or username is None:
            return jsonify({"msg":"Some data is missing"}),400    
        return jsonify({"msg":"Some data is missing"}),400
    
    if email:
        user = User.query.filter_by(email = email).one_or_none()
        if not user:
            return jsonify({"msg":"bad credentials"}), 400
    if  username :
        user = User.query.filter_by(username = username).one_or_none()
        if not user:
            return jsonify({"msg":"bad credentials"}), 400
    
    if check_password(user.password, password, user.salt):
         additional_claims = {
             "is_admin": user.is_admin, "purpose": "Login"}
         token = create_access_token(
             identity=str(user.id),
             additional_claims=additional_claims,
             expires_delta=timedelta(hours=72))
         return jsonify({
             "token": token,
             "user": user.serialize()
         }), 200
    else:
        return ({"msg": "Las credenciales de acceso son invalidas"}), 400


@api.route('/logout', methods=['POST'])
@jwt_required()
def handle_logout():
    jwt_id  = get_jwt()["jwt_id "]
    revoked_token = RevokedToken(jwt_id =jwt_id )
    db.session.add(revoked_token)
    try:
        db.session.commit()
        return jsonify({"msg": "Cierre de sesión exitoso"}), 200
    except Exception as error:
        db.session.rollback()
        return jsonify({"error": str(error)}), 500

@api.route('/tasks', methods=['POST'])
@jwt_required()
def create_task():
    user_id = get_jwt_identity()
    data = request.json
    label = data.get("label", None)

    if not label:
        return jsonify({"msg": "Falta el campo 'label'"}), 400
    
    task = Task(label=label, user_id=user_id)
    db.session.add(task)
    try:
        db.session.commit()
        return jsonify({"msg": "Tarea creada exitosamente", "task": task.serialize()}), 201
    except Exception as error:
        db.session.rollback()
        return jsonify({"error": str(error)}), 500
    
@api.route('/tasks', methods=['GET'])
@jwt_required()
def get_tasks():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return jsonify({"msg": "Usuario no encontrado"}), 404

    tasks = [task.serialize() for task in user.tasks]
    return jsonify({"tasks": tasks}), 200

@api.route('/tasks/<int:id>', methods=['PUT'])
@jwt_required()
def update_task(id):
    user_id = get_jwt_identity()
    task = Task.query.filter_by(id=id, user_id=user_id).one_or_none()

    if not task:
        return jsonify({"msg": "Tarea no encontrada o no tienes permiso para editarla"}), 404
    
    data = request.json
    if "label" in data:
        task.label = data["label"]
    if "completed" in data:
        task.completed = data["completed"]

    db.session.commit()
    return jsonify({"msg": "Tarea actualizada exitosamente", "task": task.serialize()}), 200

@api.route('/tasks/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_task(id):
    user_id = get_jwt_identity()
    task = Task.query.filter_by(id=id, user_id=user_id).one_or_none()

    if not task:
        return jsonify({"msg": "Tarea no encontrada o no tienes permiso para eliminarla"}), 404
    
    db.session.delete(task)
    db.session.commit()
    return jsonify({"msg": "Tarea eliminada exitosamente"}), 200
