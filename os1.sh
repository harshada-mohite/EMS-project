#!\bin\bash
opt=1
while["$opt" -lt6];
do
printf"1.create address book\n2.view address book\n3.insert\n4.delete record\n5.modify\n\n"
read opt

case $opt in
1)
printf"enter filename:"
read filename
