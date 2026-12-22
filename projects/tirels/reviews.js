// Customer reviews copied word for word from tirels.com, in the same order: name, stars, date, text.
const REVIEWS = {
 "restore": [
  [
   "Hashim",
   5,
   "2026-07-15",
   "So far great service and is good Hair fall has been improved and looking for regrowth 🤲"
  ],
  [
   "Kashif Randhawa",
   5,
   "2026-07-16",
   "Aoa Using this spray from around 6 and a half months and It improved my scalp and hair density overall its going so great Am grateful for this Price thori or km kr dain bs"
  ],
  [
   "Ali Raza",
   4,
   "2026-07-16",
   "Using this spray for 2 months now. Hair fall has reduced a lot and I can already see small baby hairs near my hairline. But It finish in 25 days🥲"
  ],
  [
   "Usman Ahmed",
   5,
   "2026-07-16",
   "Just started use krka hi bata skta hu"
  ],
  [
   "Hassan Malik",
   5,
   "2026-07-16",
   "I was doubtful before ordering because of lesser reviews but this spray actually worked for me. I am not sure how long I have to use it?"
  ],
  [
   "Khurram",
   4,
   "2026-07-16",
   "Spray is good and easy to use. The smell is a little strong Used minoxidil First time Kya mjhy diet ne kych add krna he?"
  ],
  [
   "Fahad jutt",
   5,
   "2026-07-16",
   "Alhamdullilah"
  ],
  [
   "Danish Ali",
   5,
   "2026-07-16",
   "Been using twice daily. Temples are filling slowly and overall hair quality phle se bhtr feel hoti he"
  ],
  [
   "Imran",
   3,
   "2026-07-16",
   "Bht late delivery kia last time jldi aya tha dosra spray start kia he spray genuine he 👍🏾"
  ],
  [
   "Asma",
   5,
   "2026-07-16",
   "Ordered this for my husband. He was suffering from hairfall and hair line was receding now much better thank you"
  ],
  [
   "Yar khan",
   5,
   "2026-07-16",
   "Is minoxidil se dryness or dandruff hmko nai huwa or ye smooth he kafi jild pr"
  ],
  [
   "Irshad Ahmad",
   5,
   "2026-07-18",
   "Crown area has improved but It took upto 5 months using once a night! Its a bit hard to use daily but now its in my routine Satisfied with results overall 👍"
  ],
  [
   "Israr chan",
   5,
   "2026-07-18",
   "Hairline par baby hair again regrow huna shure hoe hain Not sure kab tak complete reuslts ain ge but phla sa improvement he"
  ],
  [
   "Kashan",
   5,
   "2026-07-19",
   "Hairoin 👍"
  ],
  [
   "Ahsan",
   5,
   "2026-07-24",
   "Best results in two months Alhamdullilah"
  ],
  [
   "Yasir",
   5,
   "2026-07-24",
   "Use krna se phle tnsn tha k regular use krna pry ge lekin jbse results ml rahy hain ab achi routine set hoi he"
  ],
  [
   "Irfat rao",
   5,
   "2026-07-24",
   "Bht daraya tha logo ne or bht hair oil use ke but time zaya its good real results thora phle shuru kr dena chhaye th"
  ],
  [
   "Salahudeen",
   5,
   "2026-07-24",
   "Using on my dermatologist recommendation the minoxidil 5% he also recommended me finasteride oral but I am using this All in 1 hairoin its giving good results"
  ],
  [
   "Anish",
   4,
   "2026-07-24",
   "9/10 overall ok he thori price km honi chhaye"
  ],
  [
   "Danish",
   5,
   "2026-08-01",
   "Mere gap fill ho gye hain or density bht achi ho gyi he hair fall ruk gya he bht acha result aya mujhy shukria"
  ],
  [
   "Ikram",
   5,
   "2026-08-01",
   "Insane formulation and best pricing 🔥 best results"
  ],
  [
   "Ahman",
   4,
   "2026-08-04",
   "I have started seeing little baby hair around my hairline I am not sure if its due to this spray its my 3rd month"
  ],
  [
   "gazanfar khan",
   5,
   "2026-08-04",
   "So far its good"
  ],
  [
   "Haseeb",
   5,
   "2026-08-09",
   "Legit"
  ],
  [
   "Arsh",
   5,
   "2026-08-16",
   "i think they have improved their quality now. A visible difference felt between the last bottle and what i ordered now. It is more scalp friendly and without pungent alcohol fragrance"
  ],
  [
   "arshman",
   5,
   "2026-08-16",
   "Best spray for genetic hair fall its my 3rd order & 8th bottle hairfall has stopped and regrowth started! recommended"
  ],
  [
   "mujahid",
   5,
   "2026-08-16",
   "bht acha result aya mjhy ap doctor se recommend krwa k yhi spray apne bhai ko b bhjwaya he saudia me"
  ],
  [
   "hayat khan",
   5,
   "2026-08-23",
   "i am using it since 4 months. Phly to mjy lga k bht fazul hy but last one i ordered was excellent. Sach mn ab acha ho gya hy bht."
  ],
  [
   "sidra amin",
   5,
   "2026-08-23",
   "i ordered it for my husband last week and its so good. No irritation at all like other so called famous brands. My husband is very much satisfied."
  ],
  [
   "anas hussain",
   5,
   "2026-08-23",
   "yar iss baar bht acha nikla hy ap ka spray. Mn pehly soch ra tha k change kr lu brand but this time it is very good. Alcoho wali boo bilkul nahi hy"
  ],
  [
   "ahmad",
   5,
   "2026-08-23",
   "i think u guyz chaged the source of spray. Its good now actually. I was using xtra hair before. apka spray kafi different hy. Koi smell ni koi color ni."
  ],
  [
   "habib ullah",
   4,
   "2026-08-23",
   "ye kafi acha spray bhai apka bss quantity kam hy. Greasy nahin hae. Very good"
  ],
  [
   "Huzaifa",
   5,
   "2026-08-24",
   "Gentle, effective, and calm spray. Highly recommended"
  ],
  [
   "hameedullah",
   5,
   "2026-08-26",
   "have you upgraded your formula? this one is excellent. No alcoholic odor at all. Phly bht pungent odor thi. I liked it now"
  ],
  [
   "hassan",
   4,
   "2026-08-26",
   "Ek start km ap ki quantity ki waja se dea hy. I was using radiance 360 xtra hair bht hi greasy tha. Yours is too light weight and fragrance free. Ethanol wali irritating fragrance nahi hy."
  ],
  [
   "umer",
   5,
   "2026-08-26",
   "baby hair around my hair line I am so happy after using 3 months hairoin spray"
  ],
  [
   "abdul wahid",
   5,
   "2026-08-26",
   "hair density phr se aaany lg gai he or sir mera bhr rhaa he pora result kbkt aye ga dekho Alhamdullilah satisfied with this spray"
  ],
  [
   "Saad Mayo",
   5,
   "2026-08-26",
   "This time product is totally changed but mujhy pasand i iss baar kafi"
  ],
  [
   "hammad Rauf",
   5,
   "2026-08-27",
   "i like the consistency now. Much upgraded"
  ],
  [
   "sidra ayub",
   4,
   "2026-08-28",
   "The product seems much improved now. I ordered yours for my fiance and previous ones he didnt liked at all but this time we received the product is amazingly changed and much more acceptable. No bad odour, no greasy texture, light in weight. Hoping for the best results now. We switched from radiance, that was totally pathetic product, total wastage of money that was."
  ],
  [
   "hashu",
   4,
   "2026-08-29",
   "it turns out to be a good and refined now. Pehle to particles aty the andr"
  ],
  [
   "M Ayub",
   5,
   "2026-09-02",
   "yar this is far far far better than radiance 360 and rxhairlab sprays. Wo to esa lgta tha k koi oil lga lia. Ap ka formula bht stable feel hta hy"
  ],
  [
   "Mohd Ali",
   5,
   "2026-09-02",
   "You switched the vendor or switched to another source? It seems. iss dafa bohut premium feel arahi"
  ],
  [
   "Talha mir",
   5,
   "2026-09-07",
   "At first i thought they are scamming me because bottle looked like it had little liquid inside above and finished in around 15 days but they explained its an airless bottle with a plate system inside with every pump the plate moves upward and pushes the liquid out so there is no traditional tube and I have used it already. I also realized i was using 10 pumps twice a day thats why it finished so quickly 😅 their support is very helpful and product is good too"
  ],
  [
   "ashiq rana",
   5,
   "2026-09-08",
   "inka ye spray bhut acha ho gya hy ab. phly bht ajeeb tha"
  ],
  [
   "utba",
   4,
   "2026-09-12",
   "good product"
  ],
  [
   "haseeb",
   4,
   "2026-09-16",
   "the product is good"
  ],
  [
   "Akif Javaid",
   5,
   "2026-10-01",
   "friend told me about this. used it. much improved scalp condition now"
  ],
  [
   "Rahim Kahloon",
   5,
   "2026-10-08",
   "I used hairoin first, not liked it, shifted to Xtra hair by Radiance, literally a ghatya spray, now again shifted to hairoin, its much improved now, much better than b4. Consistency matters. Use it for 6 months atleast"
  ],
  [
   "Saif",
   5,
   "2026-10-09",
   "Just checking reviews validity"
  ],
  [
   "Haseeb",
   5,
   "2026-10-24",
   "Excellent results but jab use krty hn too 20 days bad hii liquid hota h too use nhi ho pata please change packing bottle and thaanks its 4 month results and agy b results share krta rhonga 👍☺️"
  ],
  [
   "Shazii",
   5,
   "2026-10-25",
   "Bhut acha spray hai inka"
  ]
 ],
 "advanced": [
  [
   "Hasham Chaudhary",
   5,
   "2026-07-16",
   "0k Its my 4th Month I have been using hair fall is completely stopped hair growth is better Bs ye max 1 month me khtam ho jata he otherwise Everything good"
  ],
  [
   "Talha Qudoos",
   5,
   "2026-07-16",
   "It’s a bit expensive for Every month but worth buying because this was only thing that actually helped me in my hairfall"
  ],
  [
   "Qayum khan",
   5,
   "2026-07-16",
   "Insane formula and loving it and yes its calm on scalp"
  ],
  [
   "Abdullah",
   5,
   "2026-07-16",
   "Was worried before buying 8% but With someone suggestion I started its feel so good and results are great"
  ],
  [
   "Ahmad khan",
   4,
   "2026-10-01",
   "I was using triches 5% then someone recommended me this 8% and with doctor permission I used for 3 months this is way better and now finally hairfall has controlled"
  ],
  [
   "Zakin",
   5,
   "2026-10-01",
   "Recommend 👍"
  ],
  [
   "Kashif dola",
   5,
   "2026-10-01",
   "Using in saudia 2 sal se hairfall ni tha rukta bhtri oil use kry ab 3 months se use kia aik doctor ne bataya tha ab bhtr haaa shkr"
  ],
  [
   "Kamran",
   5,
   "2026-11-22",
   "fast regrowth pretty satisfied with the results"
  ],
  [
   "Haroon",
   5,
   "2026-11-22",
   "Crown area fill hogya he look for more density 4+ months"
  ]
 ],
 "grace": [
  [
   "shiza",
   5,
   "2026-10-27",
   "just orderd very much excited and hope for regrowth + density lets seeee"
  ],
  [
   "Asma rao",
   5,
   "2026-11-22",
   "I Was using simple minoxidil from past 1 year but this combination is so good for my hair loving this now"
  ],
  [
   "Hamna",
   5,
   "2026-11-22",
   "Just Started seeing baby hair on top"
  ],
  [
   "Ayiza",
   5,
   "2026-11-22",
   "Its just my 7th week and hairfall phle se kfi bhtr ha"
  ]
 ]
};
