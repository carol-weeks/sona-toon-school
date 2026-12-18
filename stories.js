// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Toon School: Story Time. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// New stories for this app, and short retellings of public domain tales
// (Aesop; Beatrix Potter, 1902; L. Frank Baum, 1900; Lewis Carroll, 1865).
// Each page is a list of [speaker, words]. Questions: [question, right, wrong...].
"use strict";
var STORIES = [
  { id: "stairs", title: "Biscuit and the Squeaky Stairs", teacher: "biscuit", music: "mystery", pages: [
    [["narrator", "One windy night, Biscuit the Mystery Pup heard a sound on the stairs."], ["narrator", "Squeak. Squeak. Squeak."], ["biscuit", "Yikes! Wh-wh-who's there?"]],
    [["narrator", "Biscuit's ears shook. His tail tucked under. But a good detective always looks for clues."], ["biscuit", "Okay, Biscuit. Be brave. Find the clues."]],
    [["narrator", "Clue number one: tiny crumbs of cheese on the bottom step."], ["narrator", "Clue number two: a long, thin tail print in the dust."], ["biscuit", "Cheese... a thin tail... hmm!"]],
    [["narrator", "Biscuit tiptoed up, one step at a time. Squeak. Squeak. At the top, behind a basket, he found..."], ["narrator", "a little gray mouse, holding a big piece of cheese!"]],
    [["biscuit", "Ha! The mystery of the squeaky stairs is solved! It was you, little mouse."], ["narrator", "The mouse giggled. Biscuit giggled too. They shared the cheese, and the stairs were quiet all night."], ["biscuit", "Case closed. And I was only a little bit scared!"]]
  ], questions: [["What did Biscuit hear on the stairs?", "a squeak", "a roar", "a song"], ["What was the first clue?", "cheese crumbs", "a red hat", "a footprint in mud"], ["Who made the sound?", "a little mouse", "a big bear", "the wind"]] },

  { id: "picnic", title: "Patch and Button's Rainy Day Picnic", teacher: "patch", music: "story", pages: [
    [["narrator", "Patch and Button, the rag doll twins, had packed a picnic basket."], ["patch", "Jam sandwiches, apples, and lemonade!"], ["button", "And a big blue blanket!"]],
    [["narrator", "But when they opened the door, rain was pouring down. Pitter patter, pitter patter."], ["button", "Oh no. Rag dolls get soggy in the rain."]],
    [["patch", "Wait, Button! Who says a picnic has to be outside?"], ["narrator", "Patch spread the big blue blanket on the living room floor."]],
    [["button", "I'll make the sun!"], ["narrator", "Button drew a big yellow sun and taped it to the wall. Patch put a paper flower in a cup."]],
    [["narrator", "They ate their jam sandwiches and listened to the rain sing on the window."], ["patch", "This is the best picnic ever."], ["button", "Rain or shine, a picnic with you is always fine."]]
  ], questions: [["Why couldn't they go outside?", "it was raining", "it was snowing", "it was night"], ["Where did they have the picnic?", "on the living room floor", "in the park", "on the roof"], ["What did Button draw?", "a sun", "a dog", "a boat"]] },

  { id: "song", title: "Pip Finds Her Song", teacher: "pip", music: "pip", pages: [
    [["narrator", "Pip the Songbird woke up and opened her beak to sing. But nothing came out but a tiny peep."], ["pip", "Peep? Where did my song go?"]],
    [["narrator", "Pip flew to the river. The river went splish, splash, splish."], ["pip", "That's a nice sound, but it's not my song."]],
    [["narrator", "Pip flew to the farm. The rooster crowed, the cow mooed, and the pig oinked."], ["pip", "Those are fine songs, but not mine!"]],
    [["narrator", "Pip sat on a branch and felt sad. Then a little girl walked by, humming the ABCs."], ["pip", "A, B, C, D... that's it! Every letter has a sound, and together they make a song!"]],
    [["narrator", "Pip sang the ABCs from A all the way to Z. The river, the rooster and the cow all joined in."], ["pip", "Tweet tweet! My song was inside me all along!"]]
  ], questions: [["What was wrong with Pip in the morning?", "she could not sing", "she could not fly", "she was hungry"], ["Which song helped Pip?", "the ABCs", "a lullaby", "a birthday song"], ["Where did Pip go first?", "the river", "the city", "the moon"]] },

  { id: "carrots", title: "Jasper Counts the Carrots", teacher: "jasper", music: "jasper", pages: [
    [["narrator", "Jasper Jackrabbit grew a big garden full of carrots."], ["jasper", "Let's see. One, two, three, four, five rows of carrots!"]],
    [["narrator", "Each row had two carrots. Jasper scratched his long ears."], ["jasper", "Five rows, with two in each... that's two, four, six, eight, ten carrots! Easy as carrot pie."]],
    [["narrator", "Just then, his friends came hopping by. Biscuit, Pip, Patch, and Button."], ["biscuit", "Wow, Jasper! Those carrots look yummy."]],
    [["jasper", "Ten carrots, and five of us. If we share them fair and square, everybody gets two!"], ["narrator", "Jasper handed out two carrots to each friend, and two to himself."]],
    [["narrator", "Crunch, crunch, crunch! Everyone smiled."], ["jasper", "Numbers are good, but sharing with friends is even better."]]
  ], questions: [["How many rows of carrots were there?", "5", "3", "10"], ["How many carrots did Jasper have in all?", "10", "5", "12"], ["How many carrots did each friend get?", "2", "1", "5"]] },

  { id: "hunt", title: "Hubert's Very Quiet Hunt", teacher: "hubert", music: "hubert", pages: [
    [["narrator", "Hubert Bumbleton put on his big green hat and picked up his net."], ["hubert", "Shush, shush. Today I'm hunting for the rare and wonderful Golden Butterfly."]],
    [["narrator", "Hubert tiptoed into the woods. He stepped on a stick. Snap! He tripped over a log. Thump!"], ["hubert", "Oopsy daisy. I'm not very quiet, am I?"]],
    [["narrator", "A Golden Butterfly fluttered by. Hubert swung his net. Whoosh! He missed, and landed in a puddle. Splash!"], ["hubert", "Oh, bother."]],
    [["narrator", "Hubert sat in the puddle. Then the butterfly landed right on the tip of his nose."], ["hubert", "Oh my. You're even prettier up close."]],
    [["narrator", "Hubert put down his net. He didn't want to catch the butterfly any more. He just wanted to watch it."], ["hubert", "I didn't catch anything today. But I made a friend. That's the best hunt of all."]]
  ], questions: [["What was Hubert hunting for?", "a Golden Butterfly", "a big bear", "a lost hat"], ["Where did Hubert land after he missed?", "in a puddle", "in a tree", "on a rock"], ["What did Hubert decide at the end?", "to watch the butterfly, not catch it", "to go home and sleep", "to buy a bigger net"]] },

  { id: "slow", title: "Zuzu Slows Down", teacher: "zuzu", music: "whirl", pages: [
    [["narrator", "Zuzu the Whirlwind Wombat did everything fast. She spun like a top. Whirra-whirra-whoosh!"], ["zuzu", "Fast is the best! Fast, fast, fast!"]],
    [["narrator", "Zuzu spun so fast through breakfast that she spilled the milk. She spun so fast through the garden that she knocked over the flowers."], ["zuzu", "Oops. And oops again."]],
    [["narrator", "Her friend Pinocchio was building a little wooden birdhouse, slowly and carefully."], ["pinocchio", "Zuzu, do you want to help? But you have to go slow."]],
    [["zuzu", "Slow? I don't know how to go slow!"], ["narrator", "Zuzu took a deep breath. In, and out. She held the hammer. Tap. Tap. Tap."]],
    [["narrator", "Before long, the birdhouse was finished, and it was beautiful. A bluebird moved right in."], ["zuzu", "Fast is fun, but slow is good too. Sometimes slow is the best way to make something great."]]
  ], questions: [["How did Zuzu like to do everything?", "fast", "slow", "upside down"], ["What were Pinocchio and Zuzu building?", "a birdhouse", "a boat", "a cake"], ["What did Zuzu learn?", "slow can be good too", "fast is always best", "hammers are loud"]] },

  { id: "tortoise", title: "The Tortoise and the Hare", teacher: "jasper", music: "story", classic: "a fable told by Aesop", pages: [
    [["narrator", "Long ago, a Hare made fun of a Tortoise for being so slow."], ["narrator", "The Tortoise said calmly, Let us have a race, and we shall see who wins."]],
    [["narrator", "The race began. The Hare dashed far ahead in a flash. He looked back. The Tortoise was a tiny dot."], ["narrator", "The Hare thought, I have plenty of time. I'll take a little nap."]],
    [["narrator", "The Tortoise kept going. Step, step, step. Slow and steady. She never stopped."]],
    [["narrator", "When the Hare woke up, he ran as fast as he could. But the Tortoise was already crossing the finish line!"]],
    [["jasper", "And that's the lesson, friends: slow and steady wins the race. Take it from a rabbit who knows!"]]
  ], questions: [["Who wanted the race?", "the Tortoise", "the Hare", "a fox"], ["What did the Hare do in the middle of the race?", "took a nap", "ate lunch", "went swimming"], ["What is the lesson?", "slow and steady wins the race", "always run fast", "never race"]] },

  { id: "lion", title: "The Lion and the Mouse", teacher: "patch", music: "story", classic: "a fable told by Aesop", pages: [
    [["narrator", "A great Lion was sleeping in the sun when a little Mouse ran across his nose."], ["narrator", "The Lion woke with a roar and caught the Mouse under his big paw."]],
    [["narrator", "Please let me go, squeaked the Mouse. One day, I may help you."], ["narrator", "The Lion laughed. How could a tiny mouse ever help me? But he let her go."]],
    [["narrator", "A few days later, the Lion was caught in a hunter's net. He roared and roared, but he could not get free."]],
    [["narrator", "The little Mouse heard him. She ran to the net and chewed, and chewed, and chewed the ropes, until the Lion was free."]],
    [["patch", "The Lion thanked the Mouse. And that teaches us that even little friends can be a big help, and kindness always comes back."]]
  ], questions: [["What woke the Lion?", "a mouse ran across his nose", "thunder", "a bird sang"], ["How did the Mouse help the Lion?", "she chewed the net", "she brought food", "she called for help"], ["What is the lesson?", "little friends can be a big help", "lions are always right", "mice are scary"]] },

  { id: "peter", title: "Peter Rabbit and Mr. McGregor's Garden", teacher: "peter", music: "garden", classic: "a retelling of the book by Beatrix Potter, 1902", pages: [
    [["narrator", "Once upon a time there were four little rabbits: Flopsy, Mopsy, Cottontail, and Peter."], ["narrator", "Their mother said, You may go into the fields, but don't go into Mr. McGregor's garden."]],
    [["narrator", "Flopsy, Mopsy and Cottontail went to pick blackberries. But Peter, who was very naughty, ran straight to Mr. McGregor's garden."], ["peter", "Lettuces! Radishes! Yum!"]],
    [["narrator", "Then Peter met Mr. McGregor! Mr. McGregor ran after him, calling, Stop, thief!"], ["narrator", "Peter ran so fast he lost his shoes, and his blue jacket got caught in a net."]],
    [["narrator", "Peter wriggled out of his jacket, hid in a watering can, and at last found the gate. He slipped under it and ran all the way home."]],
    [["narrator", "Peter was so tired that his mother put him to bed with a cup of chamomile tea. Flopsy, Mopsy and Cottontail had bread and milk and blackberries for supper."], ["peter", "Next time, I'll listen to my mother!"]]
  ], questions: [["Where did Peter's mother tell him not to go?", "Mr. McGregor's garden", "the river", "the woods"], ["What did Peter lose?", "his shoes and jacket", "his hat", "his carrot"], ["What did Peter's mother give him at bedtime?", "chamomile tea", "cake", "a new jacket"]] },

  { id: "oz", title: "Dorothy Meets the Scarecrow", teacher: "dorothy", music: "road", classic: "a retelling of The Wonderful Wizard of Oz by L. Frank Baum, 1900", pages: [
    [["narrator", "A cyclone carried Dorothy and her little dog Toto all the way from Kansas to the Land of Oz."], ["dorothy", "Toto, I want to go home. Let's follow the road of yellow brick to find the Wizard."]],
    [["narrator", "Along the road, in a cornfield, Dorothy saw a Scarecrow on a pole. Then, to her surprise, it winked at her!"], ["scarecrow", "Good day!"]],
    [["dorothy", "You can talk!"], ["scarecrow", "Indeed I can. But I'm stuck on this pole. Could you help me down?"], ["narrator", "Dorothy lifted him off the pole. He was very light, because he was stuffed with straw."]],
    [["scarecrow", "Thank you! I wish I had a brain. My head is stuffed with straw."], ["dorothy", "Come with me to the Wizard. Maybe he'll give you a brain."]],
    [["narrator", "So off they went together, down the yellow brick road, with Toto running beside them."], ["scarecrow", "I think, even without a brain, I've made a very smart choice. I've made a friend."]]
  ], questions: [["What carried Dorothy to Oz?", "a cyclone", "a boat", "a balloon"], ["What was the Scarecrow stuffed with?", "straw", "cotton", "feathers"], ["What did the Scarecrow wish for?", "a brain", "a hat", "a horse"]] },

  { id: "alice", title: "Alice and the Little Door", teacher: "alice", music: "wonder", classic: "a retelling of Alice's Adventures in Wonderland by Lewis Carroll, 1865", pages: [
    [["narrator", "Alice was sitting by the river, feeling very bored, when a White Rabbit with pink eyes ran past."], ["whiterabbit", "Oh dear! Oh dear! I shall be late!"]],
    [["narrator", "The Rabbit took a watch out of his waistcoat pocket! Alice followed him down a big rabbit hole, and down, down, down she fell."]],
    [["narrator", "She landed in a long hall full of doors. On a glass table was a tiny golden key. It opened a little door, too small for Alice to fit through."], ["alice", "Oh, I wish I could shut up like a telescope!"]],
    [["narrator", "Then she found a little bottle with a label that said, Drink Me. Alice took a sip, and she shrank, and shrank, until she was only ten inches tall."]],
    [["alice", "Curiouser and curiouser! Now I'm just the right size for that little door. But oh dear, I've left the key up on the table!"], ["narrator", "And that was only the beginning of Alice's adventures in Wonderland."]]
  ], questions: [["Who did Alice follow?", "a White Rabbit", "a cat", "a queen"], ["What did the label on the bottle say?", "Drink Me", "Eat Me", "Open Me"], ["What happened when Alice drank?", "she shrank", "she grew wings", "she fell asleep"]] },

  { id: "late", title: "The White Rabbit Is Late Again", teacher: "whiterabbit", music: "tick", pages: [
    [["whiterabbit", "Oh my ears and whiskers! It's eleven o'clock, and the tea party starts at twelve!"], ["narrator", "The White Rabbit hopped around in a hurry."]],
    [["whiterabbit", "First I need my gloves. Then my fan. Then my hat. Oh, where did I put them?"], ["narrator", "He looked under the bed. He looked in the teapot. He looked behind the clock."]],
    [["narrator", "Alice peeked in the window."], ["alice", "Mister Rabbit, your gloves are in your pocket, your fan is on the chair, and your hat is on your head!"]],
    [["whiterabbit", "Goodness gracious! Thank you, Alice! Now what time is it?"], ["narrator", "The little hand pointed to eleven. The long hand pointed to six."], ["alice", "It's half past eleven. You still have thirty minutes!"]],
    [["narrator", "The White Rabbit made it to the tea party right on time, for the very first time."], ["whiterabbit", "Learning to read a clock is the best trick of all!"]]
  ], questions: [["When did the tea party start?", "twelve o'clock", "three o'clock", "eight o'clock"], ["Where was the White Rabbit's hat?", "on his head", "in the teapot", "under the bed"], ["What time was it when Alice checked the clock?", "half past eleven", "ten o'clock", "quarter to one"]] }
];
