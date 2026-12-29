ALTER TABLE bookings ADD COLUMN revision integer NOT NULL DEFAULT 0;
ALTER TABLE submissions ADD COLUMN decision text NOT NULL DEFAULT 'new'
 CHECK (decision IN ('new','shortlisted','interview','accepted','declined'));
ALTER TABLE history ADD COLUMN detail jsonb;
ALTER TABLE outbox ADD COLUMN snapshot jsonb;
CREATE TABLE portfolio (
 id text PRIMARY KEY,
 content jsonb NOT NULL,
 published boolean NOT NULL DEFAULT false,
 version integer NOT NULL DEFAULT 1,
 position bigint GENERATED ALWAYS AS IDENTITY
);
CREATE TABLE editorial_history (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 entry text NOT NULL REFERENCES portfolio(id),
 actor text NOT NULL,
 action text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE portfolio ENABLE ROW LEVEL SECURITY;
ALTER TABLE editorial_history ENABLE ROW LEVEL SECURITY;
INSERT INTO portfolio(id,content,published) VALUES
('concert','{"id":"concert","service":"live","name":"Lagos live sessions","area":"Victoria Island, Lagos","image":"nigeria/show","alt":"A performer on a concert stage in Lagos","brief":"Ticket holders, performers and press share a single forecourt before a live recording.","stations":["Ticket check","Guest list desk","Artist liaison"],"plan":["Separate ticket holders from the guest list queue at the first signpost. Keep the side entrance clear for performers and crew.","A host confirms each artist’s arrival with production. Floor ushers hold late arrivals until a break in recording.","Direct the audience towards the agreed pickup area while the artist host coordinates departures with production."]}'::jsonb,true),
('conference','{"id":"conference","service":"conference","name":"The leadership forum","area":"Ikeja, Lagos","image":"nigeria/forum","alt":"A planning session around a conference table","brief":"A morning keynote leads into parallel workshops with different delegate lists.","stations":["Badge desk","Speaker reception","Workshop doors"],"plan":["Split badges by surname and send spelling changes to a separate help desk. Meet speakers at the side entrance.","Move two ushers to the workshop junction before the keynote ends. Use printed session names as well as room numbers.","Return unclaimed badges to the organiser and flag any delegates waiting for attendance letters."]}'::jsonb,true),
('vip','{"id":"vip","service":"vip","name":"Artists’ preview night","area":"Ikoyi, Lagos","image":"landing/gala","alt":"Two guests at an evening presentation","brief":"Invited guests arrive in short windows before a private exhibition opens to the public.","stations":["Named guest desk","Gallery escorts","Vehicle liaison"],"plan":["Confirm each guest’s arrival window and preferred entrance privately with the organiser.","A dedicated host meets each party, introduces the curator and keeps the route to the viewing room clear.","Confirm the pickup point with each driver before taking guests outside. Return the private itinerary to the organiser."]}'::jsonb,true),
('festival','{"id":"festival","service":"live","name":"Open-air music festival","area":"Abuja, FCT","image":"nigeria/abuja","alt":"Concert crowd under falling confetti in Abuja","brief":"Two ticket categories and a changing stage schedule bring several waves of arrivals.","stations":["Entry lanes","Information point","Pickup signs"],"plan":["Position hosts before the entry lanes to direct guests to the right ticket check. Coordinate with venue security on access restrictions.","Update the running order at the information point and position ushers at the junction between stages.","Shift hosts to marked exits and direct guests to the correct ride pickup and shuttle points."]}'::jsonb,true),
('dinner','{"id":"dinner","service":"dinner","name":"Dinner at dusk","area":"Lekki, Lagos","image":"nigeria/group","alt":"Guests gathered for a private event in Lagos","brief":"A small guest list and a surprise toast call for a carefully timed entrance.","stations":["Welcome desk","Table hosts","Programme liaison"],"plan":["Check the table plan with the host and set aside a quiet waiting point for the guest of honour.","Seat each group and signal the MC once the final table is ready for the toast.","Help guests find their drivers and check the room with the venue lead for personal items."]}'::jsonb,true),
('wedding','{"id":"wedding","service":"wedding","name":"Two families, one reception","area":"Anambra State","image":"nigeria/anambra","alt":"An aisle leading to reception seating in Anambra","brief":"Guests from two ceremonies need a shared check-in point and clear family seating.","stations":["Family reception","Table lookup","Aisle support"],"plan":["Confirm the family lists and step-free route with the planner before the first bus arrives.","Assign a host to each family and send table changes to one desk so the lists stay consistent.","Guide family groups to the photo area and share transport updates with the coordinator."]}'::jsonb,true);
