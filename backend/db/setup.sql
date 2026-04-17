-- ============================================================
-- FILE: backend/db/setup.sql
-- Run this ONCE in Oracle SQL Developer or SQLcl to set up
-- your database tables and seed data.
-- ============================================================

-- Step 1: Drop existing tables (safe to re-run)
BEGIN
  FOR t IN (
    SELECT table_name FROM user_tables
    WHERE table_name IN (
      'RESERVATION','FLIGHT','EMPLOYEE','AIRLINE_STAFF',
      'PASSENGER','PLANE','AIRPORT'
    )
  ) LOOP
    EXECUTE IMMEDIATE 'DROP TABLE ' || t.table_name || ' CASCADE CONSTRAINTS';
  END LOOP;
END;
/

-- Drop sequences if they exist
BEGIN
  FOR s IN (
    SELECT sequence_name FROM user_sequences
    WHERE sequence_name IN (
      'SEQ_AIRPORT','SEQ_PLANE','SEQ_PASSENGER',
      'SEQ_EMPLOYEE','SEQ_STAFF','SEQ_FLIGHT','SEQ_RESERVATION'
    )
  ) LOOP
    EXECUTE IMMEDIATE 'DROP SEQUENCE ' || s.sequence_name;
  END LOOP;
END;
/

-- Step 2: Create sequences (Oracle 11g compatible alternative to IDENTITY)
CREATE SEQUENCE SEQ_AIRPORT      START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE SEQ_PLANE        START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE SEQ_PASSENGER    START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE SEQ_EMPLOYEE     START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE SEQ_STAFF        START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE SEQ_FLIGHT       START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE SEQ_RESERVATION  START WITH 1 INCREMENT BY 1;

-- Step 3: Create tables

CREATE TABLE AIRPORT (
    airport_id   NUMBER(10)    PRIMARY KEY,
    name         VARCHAR2(100) NOT NULL,
    city         VARCHAR2(80)  NOT NULL,
    address      VARCHAR2(200) NOT NULL,
    contact_no   VARCHAR2(15)  NOT NULL,
    CONSTRAINT uq_airport_name UNIQUE (name)
);

CREATE TABLE PLANE (
    plane_id     NUMBER(10)   PRIMARY KEY,
    license_no   VARCHAR2(20) NOT NULL,
    model_type   VARCHAR2(50) NOT NULL,
    manufacturer VARCHAR2(80) NOT NULL,
    capacity     NUMBER(4)    NOT NULL,
    CONSTRAINT uq_plane_license UNIQUE (license_no),
    CONSTRAINT chk_plane_capacity CHECK (capacity > 0)
);

CREATE TABLE PASSENGER (
    passenger_id NUMBER(10)    PRIMARY KEY,
    name         VARCHAR2(100) NOT NULL,
    address      VARCHAR2(200) NOT NULL,
    contact_no   VARCHAR2(15)  NOT NULL,
    CONSTRAINT uq_passenger_contact UNIQUE (contact_no)
);

CREATE TABLE EMPLOYEE (
    employee_id  NUMBER(10)    PRIMARY KEY,
    name         VARCHAR2(100) NOT NULL,
    designation  VARCHAR2(60)  NOT NULL,
    address      VARCHAR2(200) NOT NULL,
    contact_no   VARCHAR2(15)  NOT NULL,
    airport_id   NUMBER(10)    NOT NULL,
    CONSTRAINT fk_emp_airport FOREIGN KEY (airport_id)
        REFERENCES AIRPORT(airport_id) ON DELETE CASCADE
);

CREATE TABLE AIRLINE_STAFF (
    staff_id    NUMBER(10)    PRIMARY KEY,
    name        VARCHAR2(100) NOT NULL,
    designation VARCHAR2(60)  NOT NULL,
    contact_no  VARCHAR2(15)  NOT NULL
);

CREATE TABLE FLIGHT (
    flight_id              NUMBER(10)    PRIMARY KEY,
    source_airport_id      NUMBER(10)    NOT NULL,
    destination_airport_id NUMBER(10)    NOT NULL,
    plane_id               NUMBER(10)    NOT NULL,
    departure_time         VARCHAR2(5)   NOT NULL,
    arrival_time           VARCHAR2(5)   NOT NULL,
    flight_date            DATE          NOT NULL,
    fare                   NUMBER(10, 2) NOT NULL,
    CONSTRAINT fk_flight_source FOREIGN KEY (source_airport_id)
        REFERENCES AIRPORT(airport_id),
    CONSTRAINT fk_flight_dest FOREIGN KEY (destination_airport_id)
        REFERENCES AIRPORT(airport_id),
    CONSTRAINT fk_flight_plane FOREIGN KEY (plane_id)
        REFERENCES PLANE(plane_id),
    CONSTRAINT chk_fare_positive CHECK (fare > 0),
    CONSTRAINT chk_diff_airports CHECK (source_airport_id <> destination_airport_id)
);

CREATE TABLE RESERVATION (
    reservation_id NUMBER(10)   PRIMARY KEY,
    passenger_id   NUMBER(10)   NOT NULL,
    flight_id      NUMBER(10)   NOT NULL,
    staff_id       NUMBER(10),
    booking_date   DATE         DEFAULT SYSDATE NOT NULL,
    travel_date    DATE         NOT NULL,
    status         VARCHAR2(20) NOT NULL,
    CONSTRAINT fk_res_passenger FOREIGN KEY (passenger_id)
        REFERENCES PASSENGER(passenger_id),
    CONSTRAINT fk_res_flight FOREIGN KEY (flight_id)
        REFERENCES FLIGHT(flight_id),
    CONSTRAINT fk_res_staff FOREIGN KEY (staff_id)
        REFERENCES AIRLINE_STAFF(staff_id),
    CONSTRAINT chk_res_status CHECK (status IN ('CONFIRMED','CANCELLED','WAITLISTED'))
);

-- Step 4: Triggers to auto-increment PKs
CREATE OR REPLACE TRIGGER trg_airport_pk
  BEFORE INSERT ON AIRPORT FOR EACH ROW
BEGIN SELECT SEQ_AIRPORT.NEXTVAL INTO :NEW.airport_id FROM DUAL; END;
/
CREATE OR REPLACE TRIGGER trg_plane_pk
  BEFORE INSERT ON PLANE FOR EACH ROW
BEGIN SELECT SEQ_PLANE.NEXTVAL INTO :NEW.plane_id FROM DUAL; END;
/
CREATE OR REPLACE TRIGGER trg_passenger_pk
  BEFORE INSERT ON PASSENGER FOR EACH ROW
BEGIN SELECT SEQ_PASSENGER.NEXTVAL INTO :NEW.passenger_id FROM DUAL; END;
/
CREATE OR REPLACE TRIGGER trg_employee_pk
  BEFORE INSERT ON EMPLOYEE FOR EACH ROW
BEGIN SELECT SEQ_EMPLOYEE.NEXTVAL INTO :NEW.employee_id FROM DUAL; END;
/
CREATE OR REPLACE TRIGGER trg_staff_pk
  BEFORE INSERT ON AIRLINE_STAFF FOR EACH ROW
BEGIN SELECT SEQ_STAFF.NEXTVAL INTO :NEW.staff_id FROM DUAL; END;
/
CREATE OR REPLACE TRIGGER trg_flight_pk
  BEFORE INSERT ON FLIGHT FOR EACH ROW
BEGIN SELECT SEQ_FLIGHT.NEXTVAL INTO :NEW.flight_id FROM DUAL; END;
/
CREATE OR REPLACE TRIGGER trg_reservation_pk
  BEFORE INSERT ON RESERVATION FOR EACH ROW
BEGIN SELECT SEQ_RESERVATION.NEXTVAL INTO :NEW.reservation_id FROM DUAL; END;
/

-- Step 5: Seed data

-- Airports
INSERT INTO AIRPORT (name, city, address, contact_no) VALUES ('Indira Gandhi International','New Delhi','NH-8, New Delhi 110037','01124122000');
INSERT INTO AIRPORT (name, city, address, contact_no) VALUES ('Chhatrapati Shivaji Maharaj International','Mumbai','Santa Cruz, Mumbai 400099','02266851010');
INSERT INTO AIRPORT (name, city, address, contact_no) VALUES ('Kempegowda International','Bangalore','Devanahalli, Bangalore 560300','08066782000');
INSERT INTO AIRPORT (name, city, address, contact_no) VALUES ('Rajiv Gandhi International','Hyderabad','Shamshabad, Hyderabad 501218','04066542222');
INSERT INTO AIRPORT (name, city, address, contact_no) VALUES ('Chennai International','Chennai','Tirusulam, Chennai 600027','04422561711');

-- Planes
INSERT INTO PLANE (license_no, model_type, manufacturer, capacity) VALUES ('VT-ABC1','Boeing 737-800','Boeing',189);
INSERT INTO PLANE (license_no, model_type, manufacturer, capacity) VALUES ('VT-ABC2','Airbus A320','Airbus',180);
INSERT INTO PLANE (license_no, model_type, manufacturer, capacity) VALUES ('VT-ABC3','Boeing 787 Dreamliner','Boeing',296);
INSERT INTO PLANE (license_no, model_type, manufacturer, capacity) VALUES ('VT-ABC4','Airbus A321neo','Airbus',220);

-- Passengers
INSERT INTO PASSENGER (name, address, contact_no) VALUES ('Arjun Sharma','42 Lajpat Nagar, New Delhi','9810012345');
INSERT INTO PASSENGER (name, address, contact_no) VALUES ('Priya Mehta','7 Bandra West, Mumbai','9820098765');
INSERT INTO PASSENGER (name, address, contact_no) VALUES ('Ravi Krishnan','15 Indiranagar, Bangalore','9900011223');
INSERT INTO PASSENGER (name, address, contact_no) VALUES ('Sana Khan','22 Jubilee Hills, Hyderabad','9912233445');
INSERT INTO PASSENGER (name, address, contact_no) VALUES ('Deepa Nair','5 T Nagar, Chennai','9445566778');
INSERT INTO PASSENGER (name, address, contact_no) VALUES ('Vikram Joshi','33 Connaught Place, New Delhi','9811122334');

-- Employees
INSERT INTO EMPLOYEE (name, designation, address, contact_no, airport_id) VALUES ('Suresh Patel','Airport Director','Dwarka, New Delhi','9810099001',1);
INSERT INTO EMPLOYEE (name, designation, address, contact_no, airport_id) VALUES ('Kavita Rao','Airport Manager','Andheri, Mumbai','9820011002',2);
INSERT INTO EMPLOYEE (name, designation, address, contact_no, airport_id) VALUES ('Mohan Das','Operations Head','Koramangala, Bangalore','9900055003',3);
INSERT INTO EMPLOYEE (name, designation, address, contact_no, airport_id) VALUES ('Lakshmi Iyer','Airport Director','Shamshabad, Hyderabad','9912200004',4);
INSERT INTO EMPLOYEE (name, designation, address, contact_no, airport_id) VALUES ('Samuel Raj','Airport Manager','Tambaram, Chennai','9445500005',5);

-- Airline Staff
INSERT INTO AIRLINE_STAFF (name, designation, contact_no) VALUES ('Anjali Singh','Booking Agent','9811200001');
INSERT INTO AIRLINE_STAFF (name, designation, contact_no) VALUES ('Rahul Gupta','Senior Booking Agent','9822300002');
INSERT INTO AIRLINE_STAFF (name, designation, contact_no) VALUES ('Meera Iyer','Customer Service Lead','9933400003');

-- Flights (dates hardcoded to future dates — update if needed)
-- departure_time and arrival_time stored as HH:MM strings for simplicity
INSERT INTO FLIGHT (source_airport_id, destination_airport_id, plane_id, departure_time, arrival_time, flight_date, fare)
  VALUES (1, 2, 1, '06:00', '08:00', TRUNC(SYSDATE)+1, 4500);
INSERT INTO FLIGHT (source_airport_id, destination_airport_id, plane_id, departure_time, arrival_time, flight_date, fare)
  VALUES (2, 3, 2, '10:00', '11:30', TRUNC(SYSDATE)+1, 3800);
INSERT INTO FLIGHT (source_airport_id, destination_airport_id, plane_id, departure_time, arrival_time, flight_date, fare)
  VALUES (1, 4, 3, '07:00', '09:15', TRUNC(SYSDATE)+2, 5200);
INSERT INTO FLIGHT (source_airport_id, destination_airport_id, plane_id, departure_time, arrival_time, flight_date, fare)
  VALUES (3, 5, 4, '14:00', '15:30', TRUNC(SYSDATE)+3, 3200);
INSERT INTO FLIGHT (source_airport_id, destination_airport_id, plane_id, departure_time, arrival_time, flight_date, fare)
  VALUES (4, 1, 1, '08:00', '10:15', TRUNC(SYSDATE)+4, 4800);
INSERT INTO FLIGHT (source_airport_id, destination_airport_id, plane_id, departure_time, arrival_time, flight_date, fare)
  VALUES (5, 2, 2, '16:00', '17:45', TRUNC(SYSDATE)+5, 4100);
INSERT INTO FLIGHT (source_airport_id, destination_airport_id, plane_id, departure_time, arrival_time, flight_date, fare)
  VALUES (2, 1, 3, '09:00', '11:00', TRUNC(SYSDATE)+2, 4600);
INSERT INTO FLIGHT (source_airport_id, destination_airport_id, plane_id, departure_time, arrival_time, flight_date, fare)
  VALUES (3, 4, 4, '13:00', '14:30', TRUNC(SYSDATE)+3, 2900);

-- Reservations
INSERT INTO RESERVATION (passenger_id, flight_id, staff_id, travel_date, status)
  VALUES (1, 1, 1, TRUNC(SYSDATE)+1, 'CONFIRMED');
INSERT INTO RESERVATION (passenger_id, flight_id, staff_id, travel_date, status)
  VALUES (2, 1, 1, TRUNC(SYSDATE)+1, 'CONFIRMED');
INSERT INTO RESERVATION (passenger_id, flight_id, staff_id, travel_date, status)
  VALUES (3, 2, 2, TRUNC(SYSDATE)+1, 'CONFIRMED');
INSERT INTO RESERVATION (passenger_id, flight_id, staff_id, travel_date, status)
  VALUES (4, 3, 2, TRUNC(SYSDATE)+2, 'WAITLISTED');
INSERT INTO RESERVATION (passenger_id, flight_id, staff_id, travel_date, status)
  VALUES (5, 4, 3, TRUNC(SYSDATE)+3, 'CONFIRMED');
INSERT INTO RESERVATION (passenger_id, flight_id, staff_id, travel_date, status)
  VALUES (6, 3, 1, TRUNC(SYSDATE)+2, 'CANCELLED');
INSERT INTO RESERVATION (passenger_id, flight_id, staff_id, travel_date, status)
  VALUES (1, 5, 3, TRUNC(SYSDATE)+4, 'CONFIRMED');
INSERT INTO RESERVATION (passenger_id, flight_id, staff_id, travel_date, status)
  VALUES (2, 7, 2, TRUNC(SYSDATE)+2, 'CONFIRMED');

COMMIT;
